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
    def __init__(self):
        self.user_id = "user-123"
        self.updated_at = None

    async def save(self):
        return None

    @staticmethod
    async def get(_conversation_obj_id):
        return _MockConversation()


class _MockMessageQuery:
    def sort(self, _field: str):
        return self

    def limit(self, _n: int):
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
    search_results = []

    def search(self, query: str, user_id: str, limit: int = 5):
        return list(self.__class__.search_results)


class _MockOllamaService:
    prompts = []

    async def generate(self, prompt: str) -> str:
        self.__class__.prompts.append(prompt)
        return "Mock assistant response"


def _override_auth():
    return SimpleNamespace(id="user-123")


def _extract_context_block(prompt: str) -> str:
    return prompt.split("Retrieved Context:\n", 1)[1].split("\n\nConversation History:\n", 1)[0]


def _setup_test_dependencies(monkeypatch, rag_results, threshold: float):
    async def _noop_init_db():
        return None

    monkeypatch.setattr("app.main.init_db", _noop_init_db)
    monkeypatch.setattr(chat_router, "Conversation", _MockConversation)
    monkeypatch.setattr(chat_router, "Message", _MockMessage)
    mock_rag = _MockRAGService()

    monkeypatch.setattr(
    chat_router,
    "get_rag_service",
    lambda: mock_rag
)
    monkeypatch.setattr(chat_router, "OllamaService", _MockOllamaService)
    monkeypatch.setattr(chat_router.settings, "max_message_length", 4000)
    monkeypatch.setattr(chat_router.settings, "max_history_messages", 20)
    monkeypatch.setattr(chat_router.settings, "chat_rate_limit_per_minute", 20)
    monkeypatch.setattr(chat_router.settings, "rag_min_similarity_score", threshold)
    monkeypatch.setattr(chat_router, "chat_complete_rate_limiter", InMemoryRateLimiter(now_provider=lambda: 1000.0))

    _MockRAGService.search_results = list(rag_results)
    _MockMessage.inserted = []
    _MockOllamaService.prompts = []
    app.dependency_overrides[get_current_user] = _override_auth


def _make_request(client: TestClient):
    payload = {
        "conversation_id": "665ff0c0f1c2bdf3e3a1b0bb",
        "message": "Tell me about machine learning.",
    }
    return client.post("/api/v1/chat/complete", json=payload)


def test_chat_complete_rag_threshold_includes_chunks_above_threshold(monkeypatch):
    _setup_test_dependencies(
        monkeypatch,
        rag_results=[{"chunk_text": "Relevant chunk", "document_id": "doc-1", "similarity_score": 0.9}],
        threshold=0.6,
    )

    try:
        with TestClient(app) as client:
            response = _make_request(client)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    context_block = _extract_context_block(_MockOllamaService.prompts[0])
    assert "Relevant chunk" in context_block
    assert "(No relevant context found)" not in context_block


def test_chat_complete_rag_threshold_excludes_chunks_below_threshold(monkeypatch):
    _setup_test_dependencies(
        monkeypatch,
        rag_results=[{"chunk_text": "Low relevance chunk", "document_id": "doc-1", "similarity_score": 0.4}],
        threshold=0.6,
    )

    try:
        with TestClient(app) as client:
            response = _make_request(client)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    context_block = _extract_context_block(_MockOllamaService.prompts[0])
    assert "Low relevance chunk" not in context_block
    assert context_block == "(No relevant context found)"


def test_chat_complete_rag_threshold_mixed_scores_keep_only_valid_chunks(monkeypatch):
    _setup_test_dependencies(
        monkeypatch,
        rag_results=[
            {"chunk_text": "Keep this chunk", "document_id": "doc-1", "similarity_score": 0.85},
            {"chunk_text": "Drop this chunk", "document_id": "doc-2", "similarity_score": 0.2},
            {"chunk_text": "Boundary chunk", "document_id": "doc-3", "similarity_score": 0.6},
        ],
        threshold=0.6,
    )

    try:
        with TestClient(app) as client:
            response = _make_request(client)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    context_block = _extract_context_block(_MockOllamaService.prompts[0])
    assert "Keep this chunk" in context_block
    assert "Boundary chunk" in context_block
    assert "Drop this chunk" not in context_block


def test_chat_complete_rag_threshold_no_valid_chunks_uses_empty_context_label(monkeypatch):
    _setup_test_dependencies(
        monkeypatch,
        rag_results=[
            {"chunk_text": "Low relevance chunk", "document_id": "doc-1", "similarity_score": 0.1},
            {"chunk_text": "", "document_id": "doc-2", "similarity_score": 0.99},
            {"chunk_text": "Missing score chunk", "document_id": "doc-3"},
        ],
        threshold=0.6,
    )

    try:
        with TestClient(app) as client:
            response = _make_request(client)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    context_block = _extract_context_block(_MockOllamaService.prompts[0])
    assert context_block == "(No relevant context found)"
