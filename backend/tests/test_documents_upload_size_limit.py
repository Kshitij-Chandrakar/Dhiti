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
from app.routers import documents as documents_router
from app.routers.auth import get_current_user


class _MockDocumentRecord:
    def __init__(self, **kwargs):
        self.id = "mock-doc-id"
        self.upload_date = datetime.utcnow()
        self.updated_at = datetime.utcnow()
        for key, value in kwargs.items():
            setattr(self, key, value)

    async def insert(self):
        return None

    async def delete(self):
        return None


class _MockRAGService:
    calls = []

    def index_document(self, document_id: str, user_id: str, file_path: str, file_type: str) -> int:
        self.__class__.calls.append((document_id, user_id, file_path, file_type))
        return 1

    def delete_document_chunks(self, document_id: str, user_id: str) -> None:
        return None


def _override_auth():
    return SimpleNamespace(id="user-123")


def _setup_test_dependencies(monkeypatch, tmp_path):
    async def _noop_init_db():
        return None

    monkeypatch.setattr("app.main.init_db", _noop_init_db)
    monkeypatch.setattr(documents_router, "DocumentRecord", _MockDocumentRecord)
    mock_rag = _MockRAGService()

    monkeypatch.setattr(
    documents_router,
    "get_rag_service",
    lambda: mock_rag
)
    monkeypatch.setattr(documents_router, "UPLOADS_DIR", tmp_path)
    monkeypatch.setattr(documents_router.settings, "max_file_size_mb", 10)
    _MockRAGService.calls = []
    app.dependency_overrides[get_current_user] = _override_auth


def test_upload_rejects_file_larger_than_configured_limit(monkeypatch, tmp_path):
    _setup_test_dependencies(monkeypatch, tmp_path)

    oversized_payload = b"a" * (10 * 1024 * 1024 + 1)
    try:
        with TestClient(app) as client:
            response = client.post(
                "/api/v1/documents/upload",
                files={"file": ("oversized.txt", oversized_payload, "text/plain")},
            )
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 413
    assert response.json() == {"detail": "Maximum file size is 10 MB"}
    assert list(tmp_path.iterdir()) == []


def test_upload_accepts_file_at_configured_limit(monkeypatch, tmp_path):
    _setup_test_dependencies(monkeypatch, tmp_path)

    boundary_payload = b"a" * (10 * 1024 * 1024)
    try:
        with TestClient(app) as client:
            response = client.post(
                "/api/v1/documents/upload",
                files={"file": ("boundary.txt", boundary_payload, "text/plain")},
            )
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 201, response.text
    payload = response.json()
    assert payload["document_id"] == "mock-doc-id"
    assert payload["file_size"] == len(boundary_payload)
    assert payload["file_type"] == ".txt"
    assert len(_MockRAGService.calls) == 1
