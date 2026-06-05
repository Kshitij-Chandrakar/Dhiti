import os
import sys
from dataclasses import dataclass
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


@dataclass
class _HistoryMessage:
    role: str
    content: str
    timestamp: int


class _MockConversation:
    def __init__(self):
        self.user_id = "user-123"
        self.updated_at = None
        self.document_mode = False
        self.id = "mock-conversation-id"
        self.title = "New Conversation"

    async def save(self):
        return None

    @staticmethod
    async def get(_conversation_obj_id):
        return _MockConversation()


class _MockMessageQuery:
    def __init__(self, data):
        self._data = list(data)
        self._sort_field = None
        self._limit = None

    def sort(self, field: str):
        self._sort_field = field
        return self

    def limit(self, n: int):
        self._limit = n
        return self

    async def to_list(self):
        data = list(self._data)
        if self._sort_field == "-timestamp":
            data.sort(key=lambda message: message.timestamp, reverse=True)
        elif self._sort_field == "timestamp":
            data.sort(key=lambda message: message.timestamp)
        if self._limit is not None:
            data = data[: self._limit]
        return data


class _MockMessage:
    history_seed = []
    inserted = []

    def __init__(self, **kwargs):
        self.kwargs = kwargs

    async def insert(self):
        self.__class__.inserted.append(self.kwargs)
        return None

    @staticmethod
    def find(_query):
        return _MockMessageQuery(_MockMessage.history_seed)


class _MockRAGService:
    def search(self, query: str, user_id: str, limit: int = 5):
        return []

    def search_with_diagnostics(self, query: str, user_id: str, limit: int = 5):
        return {
            "results": [],
            "embedding_ms": 0.0,
            "rag_ms": 0.0,
        }


class _MockOllamaService:
    prompts = []

    async def generate(self, prompt: str) -> str:
        self.__class__.prompts.append(prompt)
        return "Mock assistant response"

    async def generate_with_diagnostics(self, prompt: str):
        self.__class__.prompts.append(prompt)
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


def _extract_history_block(prompt: str) -> str:
    return prompt.split("Conversation History:\n", 1)[1].split("\n\nCurrent User Message:\n", 1)[0]


async def _mock_load_user_memories(_user_id):
    return []


def _setup_test_dependencies(monkeypatch, history_messages, history_limit: int):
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
    monkeypatch.setattr(chat_router, "OllamaService", _MockOllamaService)
    monkeypatch.setattr(chat_router.settings, "max_history_messages", history_limit)
    monkeypatch.setattr(chat_router.settings, "max_message_length", 4000)
    monkeypatch.setattr(chat_router.settings, "chat_rate_limit_per_minute", 20)
    monkeypatch.setattr(chat_router, "chat_complete_rate_limiter", InMemoryRateLimiter(now_provider=lambda: 1000.0))

    _MockMessage.history_seed = list(history_messages)
    _MockMessage.inserted = []
    _MockOllamaService.prompts = []
    app.dependency_overrides[get_current_user] = _override_auth


def test_chat_complete_history_window_keeps_all_when_under_limit(monkeypatch):
    history_messages = [
        _HistoryMessage(role="user", content="Message 1", timestamp=1),
        _HistoryMessage(role="assistant", content="Message 2", timestamp=2),
        _HistoryMessage(role="user", content="Message 3", timestamp=3),
    ]
    _setup_test_dependencies(monkeypatch, history_messages=history_messages, history_limit=20)

    payload = {"conversation_id": "665ff0c0f1c2bdf3e3a1b0bb", "message": "Current question"}
    try:
        with TestClient(app) as client:
            response = client.post("/api/v1/chat/complete", json=payload)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    prompt = _MockOllamaService.prompts[0]
    history_block = _extract_history_block(prompt)
    assert "User: Message 1" in history_block
    assert "Assistant: Message 2" in history_block
    assert "User: Message 3" in history_block


def test_chat_complete_history_window_uses_most_recent_n_when_over_limit(monkeypatch):
    history_messages = [
        _HistoryMessage(role="user", content=f"Message {index}", timestamp=index)
        for index in range(1, 11)
    ]
    _setup_test_dependencies(monkeypatch, history_messages=history_messages, history_limit=3)

    payload = {"conversation_id": "665ff0c0f1c2bdf3e3a1b0bb", "message": "Current question"}
    try:
        with TestClient(app) as client:
            response = client.post("/api/v1/chat/complete", json=payload)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    prompt = _MockOllamaService.prompts[0]
    history_block = _extract_history_block(prompt)
    assert "User: Message 8" in history_block
    assert "User: Message 9" in history_block
    assert "User: Message 10" in history_block
    assert "User: Message 7" not in history_block


def test_chat_complete_history_window_prompt_order_is_chronological(monkeypatch):
    history_messages = [
        _HistoryMessage(role="user", content=f"Message {index}", timestamp=index)
        for index in range(1, 11)
    ]
    _setup_test_dependencies(monkeypatch, history_messages=history_messages, history_limit=3)

    payload = {"conversation_id": "665ff0c0f1c2bdf3e3a1b0bb", "message": "Current question"}
    try:
        with TestClient(app) as client:
            response = client.post("/api/v1/chat/complete", json=payload)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200, response.text
    prompt = _MockOllamaService.prompts[0]
    history_block = _extract_history_block(prompt)

    idx_8 = history_block.index("User: Message 8")
    idx_9 = history_block.index("User: Message 9")
    idx_10 = history_block.index("User: Message 10")
    assert idx_8 < idx_9 < idx_10
