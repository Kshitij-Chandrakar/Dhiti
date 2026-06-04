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
    def __init__(self, user_id: str):
        self.user_id = user_id
        self.updated_at = None

        self.document_mode = False
        self.id = "mock-conversation-id"

        # required by _maybe_set_conversation_title()
        self.title = "New Conversation"

    async def save(self):
        return None

    @staticmethod
    async def get(_conversation_obj_id):
        return _MockConversation(
            user_id=_TEST_CONTEXT["current_user_id"]
        )

    @staticmethod
    async def get(_conversation_obj_id):
        return _MockConversation(
            user_id=_TEST_CONTEXT["current_user_id"]
        )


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
    calls = []

    def search(self, query: str, user_id: str, limit: int = 5):
        self.__class__.calls.append((query, user_id, limit))
        return []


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
_TEST_CONTEXT = {"current_user_id": "user-123", "now": 1000.0}


def _override_auth():
    return SimpleNamespace(id=_TEST_CONTEXT["current_user_id"])

def _setup_test_dependencies(monkeypatch, rate_limit: int):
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

    async def _mock_load_user_memories(user_id):
        return []

    monkeypatch.setattr(
        chat_router,
        "_load_user_memories",
        _mock_load_user_memories
    )

    monkeypatch.setattr(chat_router, "OllamaService", _MockOllamaService)
    monkeypatch.setattr(chat_router.settings, "max_message_length", 4000)
    monkeypatch.setattr(chat_router.settings, "max_history_messages", 20)
    monkeypatch.setattr(
        chat_router.settings,
        "chat_rate_limit_per_minute",
        rate_limit,
    )

    limiter = InMemoryRateLimiter(
        now_provider=lambda: _TEST_CONTEXT["now"]
    )
    monkeypatch.setattr(
        chat_router,
        "chat_complete_rate_limiter",
        limiter
    )

    _MockMessage.inserted = []
    _MockRAGService.calls = []
    _MockOllamaService.calls = []

    app.dependency_overrides[get_current_user] = _override_auth


def _make_request(client: TestClient):
    payload = {
        "conversation_id": "665ff0c0f1c2bdf3e3a1b0bb",
        "message": "hello",
    }
    return client.post("/api/v1/chat/complete", json=payload)


def test_chat_complete_rate_limit_below_limit_succeeds(monkeypatch):
    _TEST_CONTEXT["current_user_id"] = "user-a"
    _TEST_CONTEXT["now"] = 1000.0
    _setup_test_dependencies(monkeypatch, rate_limit=3)

    try:
        with TestClient(app) as client:
            r1 = _make_request(client)
            r2 = _make_request(client)
            r3 = _make_request(client)
    finally:
        app.dependency_overrides.clear()

    assert r1.status_code == 200
    assert r2.status_code == 200
    assert r3.status_code == 200


def test_chat_complete_rate_limit_exceeding_returns_429(monkeypatch):
    _TEST_CONTEXT["current_user_id"] = "user-a"
    _TEST_CONTEXT["now"] = 1000.0
    _setup_test_dependencies(monkeypatch, rate_limit=2)

    try:
        with TestClient(app) as client:
            r1 = _make_request(client)
            r2 = _make_request(client)
            r3 = _make_request(client)
    finally:
        app.dependency_overrides.clear()

    assert r1.status_code == 200
    assert r2.status_code == 200
    assert r3.status_code == 429
    assert r3.json() == {"detail": "Rate limit exceeded. Try again later."}


def test_chat_complete_rate_limit_is_independent_per_user(monkeypatch):
    _TEST_CONTEXT["current_user_id"] = "user-a"
    _TEST_CONTEXT["now"] = 1000.0
    _setup_test_dependencies(monkeypatch, rate_limit=1)

    try:
        with TestClient(app) as client:
            first_user_a = _make_request(client)
            second_user_a = _make_request(client)

            _TEST_CONTEXT["current_user_id"] = "user-b"
            first_user_b = _make_request(client)
    finally:
        app.dependency_overrides.clear()

    assert first_user_a.status_code == 200
    assert second_user_a.status_code == 429
    assert first_user_b.status_code == 200
