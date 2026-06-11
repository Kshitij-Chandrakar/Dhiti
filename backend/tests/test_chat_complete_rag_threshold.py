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
        self.document_mode = True
        self.id = "mock-conversation-id"
        self.title = "New Conversation"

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

    def search(self, query: str, user_id: str, limit: int = 5, document_ids=None):
        return list(self.__class__.search_results)

    def search_with_diagnostics(self, query: str, user_id: str, limit: int = 5, document_ids=None):
        return {
            "results": list(self.__class__.search_results),
            "embedding_ms": 0.0,
            "rag_ms": 0.0,
        }


class _MockOllamaService:
    messages = []

    async def chat_with_diagnostics(self, messages):
        self.__class__.messages.append(messages)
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


def _extract_context_block(prompt: str) -> str:
    for message in prompt:
        content = message["content"]
        if "<document_context>" in content:
            return content.split("<document_context>\n", 1)[1].split("\n</document_context>", 1)[0]
    raise AssertionError("Document context block not found.")


async def _mock_load_user_memories(_user_id):
    return []


async def _mock_load_selected_documents(document_ids, user_id):
    return [SimpleNamespace(id=document_id, user_id=user_id) for document_id in document_ids]


def _setup_test_dependencies(monkeypatch, rag_results, threshold: float):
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
    monkeypatch.setattr(chat_router.settings, "rag_min_similarity_score", threshold)
    monkeypatch.setattr(chat_router, "chat_complete_rate_limiter", InMemoryRateLimiter(now_provider=lambda: 1000.0))

    _MockRAGService.search_results = list(rag_results)
    _MockMessage.inserted = []
    _MockOllamaService.messages = []
    app.dependency_overrides[get_current_user] = _override_auth


def _make_request(client: TestClient):
    payload = {
        "conversation_id": "665ff0c0f1c2bdf3e3a1b0bb",
        "message": "Tell me about machine learning.",
        "document_mode": True,
        "document_ids": ["665ff0c0f1c2bdf3e3a1b0c1"],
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
    context_block = _extract_context_block(_MockOllamaService.messages[0])
    assert "Relevant chunk" in context_block
    assert "(No relevant context found)" not in context_block


def test_chat_complete_rag_threshold_excludes_chunks_below_threshold(monkeypatch):
    _setup_test_dependencies(
        monkeypatch,
        rag_results=[{"chunk_text": "Low relevance chunk", "document_id": "doc-1", "similarity_score": 0.2}],
        threshold=0.6,
    )

    try:
        with TestClient(app) as client:
            response = _make_request(client)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    assert response.json() == {"response": chat_router.DOCUMENT_MODE_NO_CONTEXT_RESPONSE}
    assert _MockOllamaService.messages == []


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
    context_block = _extract_context_block(_MockOllamaService.messages[0])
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
    assert response.json() == {"response": chat_router.DOCUMENT_MODE_NO_CONTEXT_RESPONSE}
    assert _MockOllamaService.messages == []


def test_chat_complete_rag_threshold_uses_soft_fallback_context_when_close(monkeypatch):
    _setup_test_dependencies(
        monkeypatch,
        rag_results=[{"chunk_text": "Soft fallback chunk", "document_id": "doc-1", "similarity_score": 0.45}],
        threshold=0.6,
    )

    try:
        with TestClient(app) as client:
            response = _make_request(client)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    context_block = _extract_context_block(_MockOllamaService.messages[0])
    assert "Soft fallback chunk" in context_block
