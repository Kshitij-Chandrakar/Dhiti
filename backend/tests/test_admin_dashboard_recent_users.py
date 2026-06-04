import os
import sys
from datetime import datetime
from pathlib import Path
from types import SimpleNamespace

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("MONGODB_URI", "mongodb://localhost:27017/dhiti_test")
os.environ.setdefault("JWT_SECRET", "test_jwt_secret")
os.environ.setdefault("JWT_REFRESH_SECRET", "test_jwt_refresh_secret")

from app.main import app
from app.routers import admin_dashboard as admin_dashboard_router
from app.routers.auth import get_current_user


class _MockRawCursor:
    def __init__(self, docs):
        self._docs = [dict(doc) for doc in docs]
        self._limit = None

    def sort(self, key: str, direction: int = 1):
        reverse = direction == -1
        self._docs.sort(key=lambda doc: doc.get(key, datetime.min), reverse=reverse)
        return self

    def limit(self, n: int):
        self._limit = n
        return self

    async def to_list(self, length=None):
        effective_limit = self._limit if self._limit is not None else length
        if effective_limit is None:
            return list(self._docs)
        return list(self._docs)[:effective_limit]


class _MockRawCollection:
    last_query = None
    last_projection = None

    def __init__(self, docs):
        self._docs = [dict(doc) for doc in docs]

    def find(self, query, projection):
        self.__class__.last_query = query
        self.__class__.last_projection = projection

        projected_docs = []
        for doc in self._docs:
            projected_doc = {}
            for field, included in projection.items():
                if included and field in doc:
                    projected_doc[field] = doc[field]
            projected_docs.append(projected_doc)

        return _MockRawCursor(projected_docs)


class _MockUser:
    raw_documents = []

    @classmethod
    def get_pymongo_collection(cls):
        return _MockRawCollection(cls.raw_documents)


class _MockConversation:
    @classmethod
    def find_all(cls):
        raise AssertionError("Summary path should not be called in recent-users tests")


class _MockMessage:
    @classmethod
    def find_all(cls):
        raise AssertionError("Summary path should not be called in recent-users tests")


class _MockDocumentRecord:
    @classmethod
    def find_all(cls):
        raise AssertionError("Summary path should not be called in recent-users tests")


def _seed_recent_users():
    _MockUser.raw_documents = [
        {
            "_id": "u3",
            "email": "newest@example.com",
            "role": "admin",
            "is_active": True,
            "created_at": datetime(2026, 5, 31, 12, 0, 0),
            "password_hash": "do-not-return",
            "refresh_token_hash": "do-not-return",
        },
        {
            "_id": "u2",
            "email": "middle@example.com",
            "role": "user",
            "is_active": True,
            "created_at": datetime(2026, 5, 31, 11, 0, 0),
            "password_hash": "do-not-return",
        },
        {
            "_id": "u1",
            "email": "oldest@example.com",
            "role": "user",
            "is_active": False,
            "created_at": datetime(2026, 5, 31, 10, 0, 0),
            "password_hash": "do-not-return",
        },
    ]


def _setup_test_dependencies(monkeypatch, role: str):
    async def _noop_init_db():
        return None

    monkeypatch.setattr("app.main.init_db", _noop_init_db)
    monkeypatch.setattr(admin_dashboard_router, "User", _MockUser)
    monkeypatch.setattr(admin_dashboard_router, "Conversation", _MockConversation)
    monkeypatch.setattr(admin_dashboard_router, "Message", _MockMessage)
    monkeypatch.setattr(admin_dashboard_router, "DocumentRecord", _MockDocumentRecord)

    _seed_recent_users()
    _MockRawCollection.last_query = None
    _MockRawCollection.last_projection = None

    def _override_auth():
        return SimpleNamespace(
            id="665ff0c0f1c2bdf3e3a1b0a1",
            role=role,
            email="admin@example.com",
            is_active=True,
        )

    app.dependency_overrides[get_current_user] = _override_auth


def test_recent_users_admin_access_success(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="admin")

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/admin/dashboard/recent-users")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    payload = response.json()
    assert [item["user_id"] for item in payload] == ["u3", "u2", "u1"]
    for item in payload:
        assert set(item.keys()) == {"user_id", "email", "role", "is_active", "created_at"}
        assert "password_hash" not in item
        assert "refresh_token_hash" not in item

    assert _MockRawCollection.last_query == {}
    assert _MockRawCollection.last_projection == {
        "_id": 1,
        "email": 1,
        "role": 1,
        "is_active": 1,
        "created_at": 1,
    }


def test_recent_users_non_admin_gets_403(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="user")

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/admin/dashboard/recent-users")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 403
    assert response.json() == {"detail": "Admin access required"}


def test_recent_users_limit_parameter_works(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="admin")

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/admin/dashboard/recent-users?limit=2")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    payload = response.json()
    assert len(payload) == 2
    assert [item["user_id"] for item in payload] == ["u3", "u2"]


def test_recent_users_legacy_malformed_document_does_not_crash(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="admin")
    _MockUser.raw_documents.append(
        {
            "_id": "u4",
            "email": "legacy@example.com",
            "is_active": True,
            "created_at": datetime(2026, 5, 31, 13, 0, 0),
            # Missing role/password fields by design for legacy shape.
        }
    )

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/admin/dashboard/recent-users?limit=10")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    payload = response.json()
    legacy_rows = [row for row in payload if row["user_id"] == "u4"]
    assert len(legacy_rows) == 1
    assert legacy_rows[0]["role"] == "user"
