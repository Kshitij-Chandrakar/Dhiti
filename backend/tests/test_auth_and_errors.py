import os
import sys
from pathlib import Path

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("MONGODB_URI", "mongodb://localhost:27017/dhiti_test")
os.environ.setdefault("JWT_SECRET", "test_jwt_secret")
os.environ.setdefault("JWT_REFRESH_SECRET", "test_jwt_refresh_secret")

from app.main import app
from app.routers.auth import RegisterRequest


def _oversized_password() -> str:
    # 73 bytes in UTF-8 (ASCII chars map 1:1 to bytes)
    return "a" * 73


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
