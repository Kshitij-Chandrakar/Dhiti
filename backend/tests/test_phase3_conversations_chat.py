import os
import sys
import uuid
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from pymongo import MongoClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("MONGODB_URI", "mongodb://127.0.0.1:27017/dhiti_test")
os.environ.setdefault("JWT_SECRET", "test_jwt_secret")
os.environ.setdefault("JWT_REFRESH_SECRET", "test_jwt_refresh_secret")

from app.main import app


def _mongo_db():
    uri = os.environ.get("MONGODB_URI")
    if not uri:
        pytest.skip("MONGODB_URI is not configured")
    client = MongoClient(uri, serverSelectionTimeoutMS=5000)
    try:
        client.admin.command("ping")
    except Exception as exc:
        pytest.skip(f"MongoDB unavailable for integration tests: {exc}")
    db = client.get_default_database()
    if db is None:
        db = client["dhiti_test"]
    return client, db


@pytest.fixture()
def client_and_db():
    mongo_client, db = _mongo_db()
    db["users"].delete_many({})
    db["conversations"].delete_many({})
    db["messages"].delete_many({})

    with TestClient(app) as client:
        yield client, db

    db["users"].delete_many({})
    db["conversations"].delete_many({})
    db["messages"].delete_many({})
    mongo_client.close()


def _register_and_login(client: TestClient, username: str, email: str, password: str):
    reg = client.post(
        "/api/v1/auth/register",
        json={"username": username, "email": email, "password": password},
    )
    assert reg.status_code == 201, reg.text

    login = client.post(
        "/api/v1/auth/login",
        data={"username": email, "password": password},
    )
    assert login.status_code == 200, login.text
    payload = login.json()
    return payload["access_token"], payload["refresh_token"], payload["user"]["id"]


def _auth_header(token: str):
    return {"Authorization": f"Bearer {token}"}


def test_jwt_protection_all_phase3_endpoints(client_and_db):
    client, _ = client_and_db
    paths = [
        ("post", "/api/v1/conversations", {"json": {"title": "test"}}),
        ("get", "/api/v1/conversations", {}),
        ("get", "/api/v1/conversations/665ff0c0f1c2bdf3e3a1b0bb", {}),
        ("delete", "/api/v1/conversations/665ff0c0f1c2bdf3e3a1b0bb", {}),
        (
            "post",
            "/api/v1/chat/message",
            {"json": {"conversation_id": "665ff0c0f1c2bdf3e3a1b0bb", "message": "Hello"}},
        ),
        ("get", "/api/v1/chat/messages/665ff0c0f1c2bdf3e3a1b0bb", {}),
    ]
    for method, path, kwargs in paths:
        response = getattr(client, method)(path, **kwargs)
        assert response.status_code == 401, f"{method.upper()} {path} should be protected"


def test_create_and_get_user_conversations_with_persistence(client_and_db):
    client, db = client_and_db
    access_token, _, user_id = _register_and_login(
        client,
        username=f"user_{uuid.uuid4().hex[:8]}",
        email=f"user_{uuid.uuid4().hex[:8]}@example.com",
        password="TestPass123",
    )

    create = client.post(
        "/api/v1/conversations",
        json={"title": "Interview Preparation"},
        headers=_auth_header(access_token),
    )
    assert create.status_code == 201, create.text
    created = create.json()
    conversation_id = created["conversation_id"]
    assert created["title"] == "Interview Preparation"
    assert created["user_id"] == user_id

    db_doc = db["conversations"].find_one({"_id": {"$exists": True}, "user_id": user_id})
    assert db_doc is not None
    assert db_doc["title"] == "Interview Preparation"

    listed = client.get("/api/v1/conversations", headers=_auth_header(access_token))
    assert listed.status_code == 200, listed.text
    items = listed.json()
    assert any(item["conversation_id"] == conversation_id for item in items)


def test_get_single_conversation_and_messages(client_and_db):
    client, _ = client_and_db
    access_token, _, _ = _register_and_login(
        client,
        username=f"user_{uuid.uuid4().hex[:8]}",
        email=f"user_{uuid.uuid4().hex[:8]}@example.com",
        password="TestPass123",
    )
    create = client.post(
        "/api/v1/conversations",
        json={"title": "Project Plan"},
        headers=_auth_header(access_token),
    )
    conversation_id = create.json()["conversation_id"]

    send = client.post(
        "/api/v1/chat/message",
        json={"conversation_id": conversation_id, "message": "Hello Dhiti", "role": "user"},
        headers=_auth_header(access_token),
    )
    assert send.status_code == 201, send.text

    single = client.get(f"/api/v1/conversations/{conversation_id}", headers=_auth_header(access_token))
    assert single.status_code == 200, single.text
    payload = single.json()
    assert payload["conversation"]["conversation_id"] == conversation_id
    assert len(payload["messages"]) == 1
    assert "message_id" in payload["messages"][0]
    assert payload["messages"][0]["content"] == "Hello Dhiti"


def test_delete_conversation_and_cascade_messages(client_and_db):
    client, db = client_and_db
    access_token, _, user_id = _register_and_login(
        client,
        username=f"user_{uuid.uuid4().hex[:8]}",
        email=f"user_{uuid.uuid4().hex[:8]}@example.com",
        password="TestPass123",
    )
    create = client.post(
        "/api/v1/conversations",
        json={"title": "To Delete"},
        headers=_auth_header(access_token),
    )
    conversation_id = create.json()["conversation_id"]

    send = client.post(
        "/api/v1/chat/message",
        json={"conversation_id": conversation_id, "message": "cleanup check"},
        headers=_auth_header(access_token),
    )
    assert send.status_code == 201, send.text

    deleted = client.delete(f"/api/v1/conversations/{conversation_id}", headers=_auth_header(access_token))
    assert deleted.status_code == 200, deleted.text

    assert db["conversations"].find_one({"user_id": user_id, "_id": {"$exists": True}, "title": "To Delete"}) is None
    assert db["messages"].find_one({"conversation_id": conversation_id, "user_id": user_id}) is None


def test_invalid_conversation_id_returns_not_found(client_and_db):
    client, _ = client_and_db
    access_token, _, _ = _register_and_login(
        client,
        username=f"user_{uuid.uuid4().hex[:8]}",
        email=f"user_{uuid.uuid4().hex[:8]}@example.com",
        password="TestPass123",
    )

    invalid_id = "not-a-valid-objectid"
    r1 = client.get(f"/api/v1/conversations/{invalid_id}", headers=_auth_header(access_token))
    r2 = client.delete(f"/api/v1/conversations/{invalid_id}", headers=_auth_header(access_token))
    r3 = client.get(f"/api/v1/chat/messages/{invalid_id}", headers=_auth_header(access_token))
    r4 = client.post(
        "/api/v1/chat/message",
        json={"conversation_id": invalid_id, "message": "Hello"},
        headers=_auth_header(access_token),
    )
    assert r1.status_code == 404
    assert r2.status_code == 404
    assert r3.status_code == 404
    assert r4.status_code == 404


def test_access_and_delete_another_users_conversation_forbidden_by_ownership(client_and_db):
    client, _ = client_and_db
    token_a, _, _ = _register_and_login(
        client,
        username=f"usera_{uuid.uuid4().hex[:8]}",
        email=f"usera_{uuid.uuid4().hex[:8]}@example.com",
        password="TestPass123",
    )
    token_b, _, _ = _register_and_login(
        client,
        username=f"userb_{uuid.uuid4().hex[:8]}",
        email=f"userb_{uuid.uuid4().hex[:8]}@example.com",
        password="TestPass123",
    )

    create = client.post(
        "/api/v1/conversations",
        json={"title": "Private Conversation"},
        headers=_auth_header(token_a),
    )
    conversation_id = create.json()["conversation_id"]

    # User B cannot view, delete, or access messages of user A's conversation
    get_other = client.get(f"/api/v1/conversations/{conversation_id}", headers=_auth_header(token_b))
    del_other = client.delete(f"/api/v1/conversations/{conversation_id}", headers=_auth_header(token_b))
    msg_other = client.get(f"/api/v1/chat/messages/{conversation_id}", headers=_auth_header(token_b))
    send_other = client.post(
        "/api/v1/chat/message",
        json={"conversation_id": conversation_id, "message": "intrusion"},
        headers=_auth_header(token_b),
    )
    assert get_other.status_code == 404
    assert del_other.status_code == 404
    assert msg_other.status_code == 404
    assert send_other.status_code == 404


def test_send_and_get_messages_with_persistence(client_and_db):
    client, db = client_and_db
    access_token, _, user_id = _register_and_login(
        client,
        username=f"user_{uuid.uuid4().hex[:8]}",
        email=f"user_{uuid.uuid4().hex[:8]}@example.com",
        password="TestPass123",
    )
    create = client.post(
        "/api/v1/conversations",
        json={"title": "Message Thread"},
        headers=_auth_header(access_token),
    )
    conversation_id = create.json()["conversation_id"]

    send = client.post(
        "/api/v1/chat/message",
        json={"conversation_id": conversation_id, "message": "Hello from test", "role": "user"},
        headers=_auth_header(access_token),
    )
    assert send.status_code == 201, send.text
    sent = send.json()
    assert sent["conversation_id"] == conversation_id
    assert sent["content"] == "Hello from test"

    db_msg = db["messages"].find_one({"conversation_id": conversation_id, "user_id": user_id, "content": "Hello from test"})
    assert db_msg is not None

    fetched = client.get(f"/api/v1/chat/messages/{conversation_id}", headers=_auth_header(access_token))
    assert fetched.status_code == 200, fetched.text
    messages = fetched.json()
    assert len(messages) == 1
    assert messages[0]["content"] == "Hello from test"


def test_empty_message_validation(client_and_db):
    client, _ = client_and_db
    access_token, _, _ = _register_and_login(
        client,
        username=f"user_{uuid.uuid4().hex[:8]}",
        email=f"user_{uuid.uuid4().hex[:8]}@example.com",
        password="TestPass123",
    )
    create = client.post(
        "/api/v1/conversations",
        json={"title": "Validation Check"},
        headers=_auth_header(access_token),
    )
    conversation_id = create.json()["conversation_id"]

    empty = client.post(
        "/api/v1/chat/message",
        json={"conversation_id": conversation_id, "message": "   "},
        headers=_auth_header(access_token),
    )
    assert empty.status_code == 422
