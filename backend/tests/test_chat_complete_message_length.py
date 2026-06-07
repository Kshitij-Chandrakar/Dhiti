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
from app.routers import chat as chat_router
from app.routers.auth import get_current_user
from app.services.rate_limiter import InMemoryRateLimiter


class _MockConversation:
    get_calls = 0

    def __init__(self):
        self.user_id = "user-123"
        self.updated_at = None
        self.document_mode = True
        self.id = "mock-conversation-id"
        self.title = "New Conversation"

    async def save(self):
        return None

    @staticmethod
    async def get(_conversation_obj_id):
        _MockConversation.get_calls += 1
        return _MockConversation()


class _MockMessageQuery:
    def __init__(self):
        self._limit = None

    def sort(self, _field: str):
        return self

    def limit(self, n: int):
        self._limit = n
        return self

    async def to_list(self):
        return []


class _MockMessage:
    inserted = []

    def __init__(self, **kwargs):
        self.kwargs = kwargs

    async def insert(self):
        self.__class__.inserted.append(self.kwargs)
        return None

    @staticmethod
    def find(_query):
        return _MockMessageQuery()


class _MockRAGService:
    calls = []

    def search(self, query: str, user_id: str, limit: int = 5, document_ids=None):
        self.__class__.calls.append((query, user_id, limit, list(document_ids or [])))
        return []

    def search_with_diagnostics(self, query: str, user_id: str, limit: int = 5, document_ids=None):
        self.__class__.calls.append((query, user_id, limit, list(document_ids or [])))
        return {
            "results": [],
            "embedding_ms": 0.0,
            "rag_ms": 0.0,
        }


class _MockOllamaService:
    calls = []

    async def generate(self, prompt: str) -> str:
        self.__class__.calls.append(prompt)
        return "Mock assistant response"

    async def generate_with_diagnostics(self, prompt: str):
        self.__class__.calls.append(prompt)
        return (
            "Mock assistant response",
            {
                "http_request_start_ms": 0.0,
                "http_response_receive_ms": 0.0,
                "json_parse_ms": 0.0,
                "keep_alive": "",
                "num_predict": 0,
                "ollama_load_duration_ms": 0.0,
                "ollama_total_duration_ms": 0.0,
                "ollama_eval_duration_ms": 0.0,
                "ollama_prompt_eval_duration_ms": 0.0,
            },
        )


def _override_auth():
    return SimpleNamespace(id="user-123")


async def _mock_load_user_memories(_user_id):
    return []


async def _mock_load_selected_documents(document_ids, user_id):
    return [SimpleNamespace(id=document_id, user_id=user_id) for document_id in document_ids]


def _setup_test_dependencies(monkeypatch):
    async def _noop_init_db():
        return None

    monkeypatch.setattr("app.main.init_db", _noop_init_db)
    monkeypatch.setattr("app.main.init_rag_service", lambda: None)
    monkeypatch.setattr(chat_router, "Conversation", _MockConversation)
    monkeypatch.setattr(chat_router, "Message", _MockMessage)
    mock_rag = _MockRAGService()

    monkeypatch.setattr(
        chat_router,
        "get_rag_service",
        lambda: mock_rag,
    )

    monkeypatch.setattr(chat_router, "_load_user_memories", _mock_load_user_memories)
    monkeypatch.setattr(chat_router, "_load_selected_documents", _mock_load_selected_documents)
    monkeypatch.setattr(chat_router, "OllamaService", _MockOllamaService)
    monkeypatch.setattr(chat_router.settings, "max_message_length", 4000)
    monkeypatch.setattr(chat_router.settings, "max_history_messages", 20)
    monkeypatch.setattr(chat_router.settings, "chat_rate_limit_per_minute", 20)
    monkeypatch.setattr(chat_router, "chat_complete_rate_limiter", InMemoryRateLimiter(now_provider=lambda: 1000.0))

    _MockConversation.get_calls = 0
    _MockMessage.inserted = []
    _MockRAGService.calls = []
    _MockOllamaService.calls = []
    app.dependency_overrides[get_current_user] = _override_auth


def test_chat_complete_accepts_message_at_max_length(monkeypatch):
    _setup_test_dependencies(monkeypatch)
    payload = {
        "conversation_id": "665ff0c0f1c2bdf3e3a1b0bb",
        "message": "a" * 4000,
        "document_mode": True,
        "document_ids": ["665ff0c0f1c2bdf3e3a1b0c1"],
    }

    try:
        with TestClient(app) as client:
            response = client.post("/api/v1/chat/complete", json=payload)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    assert response.json() == {"response": chat_router.DOCUMENT_MODE_NO_CONTEXT_RESPONSE}
    assert _MockConversation.get_calls == 1
    assert len(_MockRAGService.calls) == 1
    assert len(_MockOllamaService.calls) == 0
    assert len(_MockMessage.inserted) == 2


def test_chat_complete_rejects_message_over_max_length(monkeypatch):
    _setup_test_dependencies(monkeypatch)
    payload = {
        "conversation_id": "665ff0c0f1c2bdf3e3a1b0bb",
        "message": "a" * 4001,
    }

    try:
        with TestClient(app) as client:
            response = client.post("/api/v1/chat/complete", json=payload)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 413
    assert response.json() == {"detail": "Message exceeds maximum length of 4000 characters"}
    assert _MockConversation.get_calls == 0
    assert _MockRAGService.calls == []
    assert _MockOllamaService.calls == []
    assert _MockMessage.inserted == []
