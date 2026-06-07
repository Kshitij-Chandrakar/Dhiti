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
from app.routers import admin as admin_router
from app.routers.auth import get_current_user


class _MockCountQuery:
    def __init__(self, count_value: int):
        self._count_value = count_value
        self._error = None

    def with_error(self, error: Exception):
        self._error = error
        return self

    async def count(self):
        if self._error is not None:
            raise self._error
        return self._count_value


class _MockUserQuery:
    def __init__(self, users):
        self._users = list(users)

    def sort(self, field: str):
        reverse = field.startswith("-")
        field_name = field[1:] if reverse else field
        self._users.sort(key=lambda user: getattr(user, field_name), reverse=reverse)
        return self

    async def to_list(self):
        return list(self._users)

    async def count(self):
        return len(self._users)


class _MockRawCursor:
    def __init__(self, docs):
        self._docs = [dict(doc) for doc in docs]

    def sort(self, key: str, direction: int = 1):
        reverse = direction == -1
        self._docs.sort(key=lambda doc: str(doc.get(key, "")), reverse=reverse)
        return self

    async def to_list(self, length=None):
        if length is None:
            return list(self._docs)
        return list(self._docs)[:length]


class _MockRawCollection:
    last_query = None
    last_projection = None
    ping_error = None

    def __init__(self, docs):
        self._docs = [dict(doc) for doc in docs]
        self.database = _MockDatabase()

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


class _MockDatabase:
    async def command(self, name: str):
        if name != "ping":
            raise RuntimeError("Unsupported command")
        if _MockRawCollection.ping_error is not None:
            raise _MockRawCollection.ping_error
        return {"ok": 1}


class _MockUser:
    store = {}
    raw_documents = []

    def __init__(self, user_id: str, email: str, role: str = "user", is_active: bool = True):
        self.id = user_id
        self.email = email
        self.role = role
        self.is_active = is_active

    async def save(self):
        self.__class__.store[str(self.id)] = self
        return None

    async def delete(self):
        self.__class__.store.pop(str(self.id), None)
        return None

    @classmethod
    async def get(cls, user_obj_id):
        return cls.store.get(str(user_obj_id))

    @classmethod
    def find_all(cls):
        return _MockUserQuery(cls.store.values())

    @classmethod
    def get_pymongo_collection(cls):
        return _MockRawCollection(cls.raw_documents)


class _MockConversation:
    count_value = 0

    @classmethod
    def find_all(cls):
        return _MockCountQuery(cls.count_value)


class _MockMessage:
    count_value = 0

    @classmethod
    def find_all(cls):
        return _MockCountQuery(cls.count_value)


class _MockDocumentRecord:
    count_value = 0

    @classmethod
    def find_all(cls):
        return _MockCountQuery(cls.count_value)


class _MockMemory:
    count_value = 0
    count_error = None

    @classmethod
    def find_all(cls):
        query = _MockCountQuery(cls.count_value)
        if cls.count_error is not None:
            query.with_error(cls.count_error)
        return query


class _MockRAGCollection:
    count_error = None

    def count(self):
        if self.__class__.count_error is not None:
            raise self.__class__.count_error
        return 0


class _MockRAGService:
    init_error = None

    def __init__(self):
        self._collection = _MockRAGCollection()


def _get_mock_rag_service():
    if _MockRAGService.init_error is not None:
        raise _MockRAGService.init_error
    return _MockRAGService()


def _seed_users():
    _MockUser.store = {
        "665ff0c0f1c2bdf3e3a1b0a1": _MockUser(
            user_id="665ff0c0f1c2bdf3e3a1b0a1",
            email="admin@example.com",
            role="admin",
            is_active=True,
        ),
        "665ff0c0f1c2bdf3e3a1b0a2": _MockUser(
            user_id="665ff0c0f1c2bdf3e3a1b0a2",
            email="user@example.com",
            role="user",
            is_active=True,
        ),
    }
    _MockUser.raw_documents = [
        {
            "_id": "665ff0c0f1c2bdf3e3a1b0a1",
            "email": "admin@example.com",
            "role": "admin",
            "is_active": True,
            "password_hash": "hash-should-never-leak",
            "refresh_token_hash": "refresh-hash-should-never-leak",
        },
        {
            "_id": "665ff0c0f1c2bdf3e3a1b0a2",
            "email": "user@example.com",
            "role": "user",
            "is_active": True,
            "password_hash": "hash-should-never-leak",
        },
    ]


def _setup_test_dependencies(monkeypatch, role: str):
    async def _noop_init_db():
        return None

    monkeypatch.setattr("app.main.init_db", _noop_init_db)
    monkeypatch.setattr(admin_router, "User", _MockUser)
    monkeypatch.setattr(admin_router, "Conversation", _MockConversation)
    monkeypatch.setattr(admin_router, "Message", _MockMessage)
    monkeypatch.setattr(admin_router, "DocumentRecord", _MockDocumentRecord)
    monkeypatch.setattr(admin_router, "Memory", _MockMemory)
    monkeypatch.setattr(admin_router, "get_rag_service", _get_mock_rag_service)

    _seed_users()
    _MockConversation.count_value = 7
    _MockMessage.count_value = 19
    _MockDocumentRecord.count_value = 3
    _MockMemory.count_value = 11
    _MockMemory.count_error = None
    _MockRawCollection.last_query = None
    _MockRawCollection.last_projection = None
    _MockRawCollection.ping_error = None
    _MockRAGCollection.count_error = None
    _MockRAGService.init_error = None

    def _override_auth():
        return SimpleNamespace(
            id="665ff0c0f1c2bdf3e3a1b0a1",
            role=role,
            email="admin@example.com",
            is_active=True,
        )

    app.dependency_overrides[get_current_user] = _override_auth


def test_admin_endpoints_allow_admin_access(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="admin")

    try:
        with TestClient(app) as client:
            stats_response = client.get("/api/v1/admin/stats")
            users_response = client.get("/api/v1/admin/users")
    finally:
        app.dependency_overrides.clear()

    assert stats_response.status_code == 200, stats_response.text
    assert stats_response.json() == {
        "total_users": 2,
        "total_conversations": 7,
        "total_messages": 19,
        "total_documents": 3,
    }

    assert users_response.status_code == 200, users_response.text
    users_payload = users_response.json()
    assert len(users_payload) == 2
    for user in users_payload:
        assert set(user.keys()) == {"user_id", "email", "role", "is_active"}
        assert "password_hash" not in user
        assert "refresh_token_hash" not in user

    assert _MockRawCollection.last_query == {}
    assert _MockRawCollection.last_projection == {"_id": 1, "email": 1, "role": 1, "is_active": 1}


def test_admin_endpoints_reject_non_admin_users(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="user")

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/admin/stats")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 403
    assert response.json() == {"detail": "Admin access required"}


def test_admin_system_status_allows_admin_access(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="admin")

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/admin/system/status")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    payload = response.json()
    assert set(payload.keys()) == {
        "backend_api",
        "mongodb",
        "authentication",
        "memory_system",
        "rag_engine",
        "checked_at",
    }
    assert payload["backend_api"]["label"] == "Backend API"
    assert payload["mongodb"]["label"] == "MongoDB"
    assert payload["authentication"]["label"] == "Authentication"
    assert payload["memory_system"]["label"] == "Memory System"
    assert payload["rag_engine"]["label"] == "RAG Engine"
    assert payload["mongodb"]["status"] == "online"
    assert payload["memory_system"]["status"] == "online"
    assert payload["rag_engine"]["status"] == "online"


def test_admin_system_status_rejects_non_admin_users(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="user")

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/admin/system/status")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 403
    assert response.json() == {"detail": "Admin access required"}


def test_admin_system_status_handles_mongodb_failure_without_crashing(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="admin")
    _MockRawCollection.ping_error = RuntimeError("mongodb unavailable")

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/admin/system/status")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    payload = response.json()
    assert payload["mongodb"]["status"] == "offline"
    assert payload["memory_system"]["status"] == "online"
    assert payload["rag_engine"]["status"] == "online"


def test_admin_system_status_service_errors_degrade_individual_services(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="admin")
    _MockMemory.count_error = RuntimeError("memory unavailable")
    _MockRAGCollection.count_error = RuntimeError("rag unavailable")

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/admin/system/status")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    payload = response.json()
    assert payload["mongodb"]["status"] == "online"
    assert payload["memory_system"]["status"] == "offline"
    assert payload["rag_engine"]["status"] == "offline"


def test_admin_can_disable_and_enable_user(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="admin")
    target_user_id = "665ff0c0f1c2bdf3e3a1b0a2"

    try:
        with TestClient(app) as client:
            disable_response = client.patch(f"/api/v1/admin/users/{target_user_id}/disable")
            enable_response = client.patch(f"/api/v1/admin/users/{target_user_id}/enable")
    finally:
        app.dependency_overrides.clear()

    assert disable_response.status_code == 200, disable_response.text
    assert disable_response.json() == {"user_id": target_user_id, "is_active": False}

    assert enable_response.status_code == 200, enable_response.text
    assert enable_response.json() == {"user_id": target_user_id, "is_active": True}


def test_admin_delete_protection_prevents_deleting_admin_account(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="admin")
    admin_user_id = "665ff0c0f1c2bdf3e3a1b0a1"

    try:
        with TestClient(app) as client:
            response = client.delete(f"/api/v1/admin/users/{admin_user_id}")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 403
    assert response.json() == {"detail": "Cannot delete admin account"}
    assert admin_user_id in _MockUser.store


def test_admin_users_handles_legacy_user_missing_password_hash(monkeypatch):
    _setup_test_dependencies(monkeypatch, role="admin")
    legacy_user_id = "665ff0c0f1c2bdf3e3a1b0a3"
    _MockUser.raw_documents.append(
        {
            "_id": legacy_user_id,
            "email": "legacy@example.com",
            "role": "user",
            "is_active": False,
        }
    )

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/admin/users")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    payload = response.json()
    legacy_rows = [row for row in payload if row["user_id"] == legacy_user_id]
    assert len(legacy_rows) == 1
    assert legacy_rows[0] == {
        "user_id": legacy_user_id,
        "email": "legacy@example.com",
        "role": "user",
        "is_active": False,
    }
