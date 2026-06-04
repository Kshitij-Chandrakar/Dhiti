import os
import sys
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


class _MockCountQuery:
    def __init__(self, count_value: int):
        self._count_value = count_value

    async def count(self):
        return self._count_value


class _MockUser:
    total_count = 0
    active_count = 0
    disabled_count = 0

    @classmethod
    def find_all(cls):
        return _MockCountQuery(cls.total_count)

    @classmethod
    def find(cls, query):
        if query == {"is_active": True}:
            return _MockCountQuery(cls.active_count)
        if query == {"is_active": False}:
            return _MockCountQuery(cls.disabled_count)
        return _MockCountQuery(0)


class _MockConversation:
    total_count = 0

    @classmethod
    def find_all(cls):
        return _MockCountQuery(cls.total_count)


class _MockMessage:
    total_count = 0

    @classmethod
    def find_all(cls):
        return _MockCountQuery(cls.total_count)


class _MockDocumentRecord:
    total_count = 0

    @classmethod
    def find_all(cls):
        return _MockCountQuery(cls.total_count)


def _setup_test_dependencies(monkeypatch, role: str):
    async def _noop_init_db():
        return None

    monkeypatch.setattr("app.main.init_db", _noop_init_db)
    monkeypatch.setattr(admin_dashboard_router, "User", _MockUser)
    monkeypatch.setattr(admin_dashboard_router, "Conversation", _MockConversation)
    monkeypatch.setattr(admin_dashboard_router, "Message", _MockMessage)
    monkeypatch.setattr(admin_dashboard_router, "DocumentRecord", _MockDocumentRecord)

    def _override_auth():
        return SimpleNamespace(
            id="665ff0c0f1c2bdf3e3a1b0a1",
            role=role,
            email="admin@example.com",
            is_active=True,
        )

    app.dependency_overrides[get_current_user] = _override_auth


def test_admin_dashboard_summary_returns_counts_for_admin(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="admin")
    _MockUser.total_count = 12
    _MockUser.active_count = 9
    _MockUser.disabled_count = 3
    _MockConversation.total_count = 34
    _MockMessage.total_count = 88
    _MockDocumentRecord.total_count = 21

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/admin/dashboard/summary")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    assert response.json() == {
        "total_users": 12,
        "active_users": 9,
        "disabled_users": 3,
        "total_conversations": 34,
        "total_messages": 88,
        "total_documents": 21,
    }


def test_admin_dashboard_summary_rejects_non_admin(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="user")

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/admin/dashboard/summary")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 403
    assert response.json() == {"detail": "Admin access required"}


def test_admin_dashboard_summary_returns_zeros_when_empty(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="admin")
    _MockUser.total_count = 0
    _MockUser.active_count = 0
    _MockUser.disabled_count = 0
    _MockConversation.total_count = 0
    _MockMessage.total_count = 0
    _MockDocumentRecord.total_count = 0

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/admin/dashboard/summary")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    assert response.json() == {
        "total_users": 0,
        "active_users": 0,
        "disabled_users": 0,
        "total_conversations": 0,
        "total_messages": 0,
        "total_documents": 0,
    }
