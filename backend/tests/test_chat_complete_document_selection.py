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
    document_mode = True

    def __init__(self):
        self.user_id = "user-123"
        self.updated_at = None
        self.document_mode = self.__class__.document_mode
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
    search_calls = []

    def search(self, query: str, user_id: str, limit: int = 5, document_ids=None):
        self.__class__.search_calls.append(
            {"query": query, "user_id": user_id, "limit": limit, "document_ids": list(document_ids or [])}
        )
        return list(self.__class__.search_results)

    def search_with_diagnostics(self, query: str, user_id: str, limit: int = 5, document_ids=None):
        self.__class__.search_calls.append(
            {"query": query, "user_id": user_id, "limit": limit, "document_ids": list(document_ids or [])}
        )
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


class _MockDocumentRecord:
    documents_by_id = {}
    get_calls = []

    @classmethod
    async def get(cls, document_obj_id):
        normalized_id = str(document_obj_id)
        cls.get_calls.append(normalized_id)
        return cls.documents_by_id.get(normalized_id)


def _override_auth():
    return SimpleNamespace(id="user-123")


async def _mock_load_user_memories(_user_id):
    return []


async def _noop_extract_and_store_memories(**_kwargs):
    return None


def _extract_context_block(prompt: str) -> str:
    for message in prompt:
        content = message["content"]
        if "<document_context>" in content:
            return content.split("<document_context>\n", 1)[1].split("\n</document_context>", 1)[0]
    raise AssertionError("Document context block not found.")


def _setup_test_dependencies(monkeypatch, *, document_mode=True, rag_results=None, document_store=None):
    async def _noop_init_db():
        return None

    monkeypatch.setattr("app.main.init_db", _noop_init_db)
    monkeypatch.setattr("app.main.init_rag_service", lambda: None)
    monkeypatch.setattr(chat_router, "Conversation", _MockConversation)
    monkeypatch.setattr(chat_router, "Message", _MockMessage)
    monkeypatch.setattr(chat_router, "DocumentRecord", _MockDocumentRecord)
    monkeypatch.setattr(chat_router, "extract_and_store_memories", _noop_extract_and_store_memories)
    monkeypatch.setattr(chat_router, "_load_user_memories", _mock_load_user_memories)
    monkeypatch.setattr(chat_router, "OllamaService", _MockOllamaService)
    monkeypatch.setattr(chat_router.settings, "max_message_length", 4000)
    monkeypatch.setattr(chat_router.settings, "max_history_messages", 20)
    monkeypatch.setattr(chat_router.settings, "chat_rate_limit_per_minute", 20)
    monkeypatch.setattr(chat_router.settings, "rag_min_similarity_score", 0.6)
    monkeypatch.setattr(chat_router, "chat_complete_rate_limiter", InMemoryRateLimiter(now_provider=lambda: 1000.0))

    mock_rag = _MockRAGService()
    monkeypatch.setattr(chat_router, "get_rag_service", lambda: mock_rag)

    _MockConversation.document_mode = document_mode
    _MockRAGService.search_results = list(rag_results or [])
    _MockRAGService.search_calls = []
    _MockMessage.inserted = []
    _MockOllamaService.messages = []
    _MockDocumentRecord.documents_by_id = dict(document_store or {})
    _MockDocumentRecord.get_calls = []
    app.dependency_overrides[get_current_user] = _override_auth


def _make_request(client: TestClient, *, document_mode=None, document_ids=None):
    payload = {
        "conversation_id": "665ff0c0f1c2bdf3e3a1b0bb",
        "message": "What does this document say?",
    }
    if document_mode is not None:
        payload["document_mode"] = document_mode
    if document_ids is not None:
        payload["document_ids"] = document_ids
    return client.post("/api/v1/chat/complete", json=payload)


def test_document_mode_selected_document_filters_rag_retrieval(monkeypatch):
    selected_document_id = "665ff0c0f1c2bdf3e3a1b0c1"
    other_document_id = "665ff0c0f1c2bdf3e3a1b0c2"
    _setup_test_dependencies(
        monkeypatch,
        document_mode=True,
        rag_results=[{"chunk_text": "Dhiti is a document intelligence assistant.", "document_id": selected_document_id, "similarity_score": 0.9}],
        document_store={
            selected_document_id: SimpleNamespace(id=selected_document_id, user_id="user-123"),
            other_document_id: SimpleNamespace(id=other_document_id, user_id="user-123"),
        },
    )

    try:
        with TestClient(app) as client:
            response = _make_request(client, document_mode=True, document_ids=[selected_document_id])
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    assert _MockRAGService.search_calls == [
        {
            "query": "What does this document say?",
            "user_id": "user-123",
            "limit": chat_router.DEFAULT_RAG_TOP_K,
            "document_ids": [selected_document_id],
        }
    ]
    context_block = _extract_context_block(_MockOllamaService.messages[0])
    assert "Dhiti is a document intelligence assistant." in context_block


def test_document_mode_empty_selected_documents_does_not_search_all_documents(monkeypatch):
    _setup_test_dependencies(monkeypatch, document_mode=True)

    try:
        with TestClient(app) as client:
            response = _make_request(client, document_mode=True, document_ids=[])
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    assert response.json() == {"response": chat_router.DOCUMENT_MODE_SELECT_DOCUMENT_RESPONSE}
    assert _MockRAGService.search_calls == []
    assert _MockOllamaService.messages == []


def test_document_mode_rejects_other_users_selected_document(monkeypatch):
    foreign_document_id = "665ff0c0f1c2bdf3e3a1b0c3"
    _setup_test_dependencies(
        monkeypatch,
        document_mode=True,
        document_store={
            foreign_document_id: SimpleNamespace(id=foreign_document_id, user_id="user-999"),
        },
    )

    try:
        with TestClient(app) as client:
            response = _make_request(client, document_mode=True, document_ids=[foreign_document_id])
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 404, response.text
    assert response.json()["detail"] == "Selected document not found."
    assert _MockRAGService.search_calls == []
    assert _MockOllamaService.messages == []


def test_document_mode_off_ignores_document_ids_and_uses_normal_chat(monkeypatch):
    selected_document_id = "665ff0c0f1c2bdf3e3a1b0c4"
    _setup_test_dependencies(
        monkeypatch,
        document_mode=False,
        document_store={
            selected_document_id: SimpleNamespace(id=selected_document_id, user_id="user-123"),
        },
    )

    try:
        with TestClient(app) as client:
            response = _make_request(client, document_mode=False, document_ids=[selected_document_id])
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    assert response.json() == {"response": "Mock assistant response"}
    assert _MockDocumentRecord.get_calls == []
    assert _MockRAGService.search_calls == []
    assert len(_MockOllamaService.messages) == 1
