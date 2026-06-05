import os
import sys
from pathlib import Path

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("MONGODB_URI", "mongodb://localhost:27017/dhiti_test")
os.environ.setdefault("JWT_SECRET", "test_jwt_secret")
os.environ.setdefault("JWT_REFRESH_SECRET", "test_jwt_refresh_secret")

from app.main import app
from app.auth import create_access_token, hash_password
from app.routers.auth import DISABLED_ACCOUNT_MESSAGE, RegisterRequest, get_current_user


def _oversized_password() -> str:
    # 73 bytes in UTF-8 (ASCII chars map 1:1 to bytes)
    return "a" * 73


class _MockAuthUser:
    def __init__(self, *, is_active: bool = True):
        self.id = "665ff0c0f1c2bdf3e3a1b0aa"
        self.username = "test_user"
        self.email = "test@example.com"
        self.password_hash = hash_password("CorrectPass123!")
        self.refresh_token_hash = None
        self.role = "user"
        self.is_active = is_active
        self.saved = False

    async def save(self):
        self.saved = True


def _patch_auth_user_lookup(monkeypatch, user: _MockAuthUser):
    class _MockUserModel:
        @staticmethod
        async def find_one(query):
            if query == {"email": user.email}:
                return user
            return None

    monkeypatch.setattr("app.routers.auth.User", _MockUserModel)


def _post_login(
    client: TestClient,
    *,
    email: str = "test@example.com",
    password: str = "CorrectPass123!",
    headers: dict | None = None,
):
    return client.post(
        "/api/v1/auth/login",
        data={
            "username": email,
            "password": password,
        },
        headers=headers,
    )


def test_register_rejects_password_over_72_bytes(monkeypatch):
    async def _noop_init_db():
        return None

    monkeypatch.setattr("app.main.init_db", _noop_init_db)

    with TestClient(app) as client:
        res = client.post(
            "/api/v1/auth/register",
            json={
                "username": "tester1",
                "email": "tester1@example.com",
                "password": _oversized_password(),
            },
        )

    assert res.status_code == 422
    body = res.json()
    assert "detail" in body
    assert "72 bytes" in str(body["detail"])


def test_register_request_accepts_valid_password():
    request = RegisterRequest(
        username="tester2",
        email="tester2@example.com",
        password="SafePass123!",
    )
    assert request.password == "SafePass123!"


def test_active_user_can_log_in(monkeypatch):
    async def _noop_init_db():
        return None

    user = _MockAuthUser(is_active=True)
    monkeypatch.setattr("app.main.init_db", _noop_init_db)
    _patch_auth_user_lookup(monkeypatch, user)

    with TestClient(app) as client:
        res = _post_login(client)

    assert res.status_code == 200
    body = res.json()
    assert body["access_token"]
    assert body["refresh_token"]
    assert body["token_type"] == "bearer"
    assert body["user"] == {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": user.role,
    }
    assert user.saved is True
    assert user.refresh_token_hash is not None


def test_disabled_user_cannot_log_in_and_receives_403(monkeypatch):
    async def _noop_init_db():
        return None

    user = _MockAuthUser(is_active=False)
    monkeypatch.setattr("app.main.init_db", _noop_init_db)
    _patch_auth_user_lookup(monkeypatch, user)

    with TestClient(app) as client:
        res = _post_login(client)

    assert res.status_code == 403
    assert res.json() == {"detail": DISABLED_ACCOUNT_MESSAGE}
    assert user.saved is False
    assert user.refresh_token_hash is None


def test_disabled_user_login_does_not_generate_jwt_tokens(monkeypatch):
    async def _noop_init_db():
        return None

    token_calls = {"access": 0, "refresh": 0}

    def _create_access_token(*args, **kwargs):
        token_calls["access"] += 1
        return "access-token"

    def _create_refresh_token(*args, **kwargs):
        token_calls["refresh"] += 1
        return "refresh-token"

    user = _MockAuthUser(is_active=False)
    monkeypatch.setattr("app.main.init_db", _noop_init_db)
    monkeypatch.setattr("app.routers.auth.create_access_token", _create_access_token)
    monkeypatch.setattr("app.routers.auth.create_refresh_token", _create_refresh_token)
    _patch_auth_user_lookup(monkeypatch, user)

    with TestClient(app) as client:
        res = _post_login(client)

    body = res.json()
    assert res.status_code == 403
    assert body == {"detail": DISABLED_ACCOUNT_MESSAGE}
    assert "access_token" not in body
    assert "refresh_token" not in body
    assert token_calls == {"access": 0, "refresh": 0}


def test_disabled_user_login_403_includes_cors_headers_for_localhost_origins(monkeypatch):
    async def _noop_init_db():
        return None

    user = _MockAuthUser(is_active=False)
    monkeypatch.setattr("app.main.init_db", _noop_init_db)
    _patch_auth_user_lookup(monkeypatch, user)

    with TestClient(app) as client:
        for origin in ("http://localhost:5173", "http://127.0.0.1:5173"):
            res = _post_login(client, headers={"Origin": origin})
            assert res.status_code == 403
            assert res.json() == {"detail": DISABLED_ACCOUNT_MESSAGE}
            assert res.headers["access-control-allow-origin"] == origin
            assert "access_token" not in res.json()
            assert "refresh_token" not in res.json()


@pytest.mark.anyio
async def test_get_current_user_rejects_disabled_user(monkeypatch):
    user = _MockAuthUser(is_active=False)

    class _MockUserModel:
        @staticmethod
        async def get(user_id):
            assert str(user_id) == user.id
            return user

    monkeypatch.setattr("app.routers.auth.User", _MockUserModel)
    token = create_access_token(user.id, role=user.role)

    with pytest.raises(HTTPException) as exc_info:
        await get_current_user(token=token)

    assert exc_info.value.status_code == 403
    assert exc_info.value.detail == DISABLED_ACCOUNT_MESSAGE


def test_global_500_payload_is_sanitized(monkeypatch):
    async def _noop_init_db():
        return None

    monkeypatch.setattr("app.main.init_db", _noop_init_db)

    @app.get("/__test_raise")
    async def _raise():
        raise RuntimeError("sensitive-internal-message")

    try:
        with TestClient(app, raise_server_exceptions=False) as client:
            res = client.get("/__test_raise")
    finally:
        # Cleanup test route from shared app instance
        app.router.routes = [r for r in app.router.routes if getattr(r, "path", None) != "/__test_raise"]

    assert res.status_code == 500
    body = res.json()
    assert body["success"] is False
    assert body["error"] == "Internal server error"
    assert body["detail"] == "Internal server error"
    assert "sensitive-internal-message" not in str(body)
