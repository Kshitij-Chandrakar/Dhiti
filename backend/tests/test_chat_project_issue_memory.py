import asyncio
import os
import sys
from datetime import datetime
from pathlib import Path
from types import SimpleNamespace

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("MONGODB_URI", "mongodb://127.0.0.1:27017/dhiti_test")
os.environ.setdefault("JWT_SECRET", "test_jwt_secret")
os.environ.setdefault("JWT_REFRESH_SECRET", "test_jwt_refresh_secret")

from app.routers import chat as chat_router
from app.routers.chat import ChatCompleteRequest
from app.services.rate_limiter import InMemoryRateLimiter


CONVERSATION_ID = "665ff0c0f1c2bdf3e3a1b0bb"
USER_ID = "665ff0c0f1c2bdf3e3a1b0aa"


class _MockConversation:
    def __init__(self):
        self.user_id = USER_ID
        self.title = "New Conversation"
        self.document_mode = False
        self.updated_at = datetime.utcnow()

    @staticmethod
    async def get(_conversation_id):
        return _MockConversation()

    async def save(self):
        return None


class _MockMessageQuery:
    def sort(self, *_args):
        return self

    def limit(self, *_args):
        return self

    async def to_list(self):
        return []


class _MockMessage:
    inserted = []

    def __init__(self, **kwargs):
        self.__dict__.update(kwargs)
        self.timestamp = kwargs.get("timestamp", datetime.utcnow())

    @classmethod
    def find(cls, *_args, **_kwargs):
        return _MockMessageQuery()

    async def insert(self):
        type(self).inserted.append(self)


class _FailingOllamaService:
    async def chat_with_diagnostics(self, _messages):
        raise AssertionError("Project issue recall should not call Ollama.")


def _memory(content, memory_type="project_issue"):
    now = datetime.utcnow()
    return SimpleNamespace(
        id=f"{memory_type}-memory-{content[:12]}",
        content=content,
        memory_type=memory_type,
        importance_score=0.88,
        similarity_score=0.8,
        ranking_score=1.68,
        created_at=now,
        updated_at=now,
    )


def _run_chat(monkeypatch, message, memories_by_type):
    _MockMessage.inserted = []

    async def _noop_extract(*_args, **_kwargs):
        return []

    async def _no_semantic_memories(*_args, **_kwargs):
        return []

    async def _load_by_type(_user_id, memory_type):
        return memories_by_type.get(memory_type, [])

    async def _load_project_issue_memories(_user_id):
        return memories_by_type.get("project_issue", [])

    monkeypatch.setattr(chat_router, "Conversation", _MockConversation)
    monkeypatch.setattr(chat_router, "Message", _MockMessage)
    monkeypatch.setattr(chat_router, "extract_and_store_memories", _noop_extract)
    monkeypatch.setattr(chat_router, "_load_user_memories", _no_semantic_memories)
    monkeypatch.setattr(chat_router, "_load_user_memories_by_type", _load_by_type)
    monkeypatch.setattr(chat_router, "_load_project_issue_memories", _load_project_issue_memories)
    monkeypatch.setattr(chat_router, "OllamaService", _FailingOllamaService)
    monkeypatch.setattr(chat_router, "chat_complete_rate_limiter", InMemoryRateLimiter(now_provider=lambda: 1000.0))
    monkeypatch.setattr(chat_router.settings, "max_message_length", 4000)
    monkeypatch.setattr(chat_router.settings, "chat_rate_limit_per_minute", 20)
    monkeypatch.setattr(chat_router.settings, "max_history_messages", 8)

    return asyncio.run(
        chat_router.complete_chat(
            ChatCompleteRequest(conversation_id=CONVERSATION_ID, message=message),
            current_user=SimpleNamespace(id=USER_ID),
        )
    )


def test_project_issue_recall_active_issue(monkeypatch):
    response = _run_chat(
        monkeypatch,
        "do you know my problem?",
        {"project_issue": [_memory("Active: User is debugging a backend issue in Dhiti.")]},
    )

    assert "backend issue in Dhiti" in response.response
    assert "Share the latest error or log" in response.response
    assert "Assistant:" not in response.response
    assert "Current User Message" not in response.response


def test_project_issue_recall_resolved_issue(monkeypatch):
    response = _run_chat(
        monkeypatch,
        "what was I debugging?",
        {"project_issue": [_memory("Resolved: User's backend issue in Dhiti was solved.")]},
    )

    assert "backend issue was solved" in response.response
    assert "If a new problem came up" in response.response
    assert "Assistant:" not in response.response
    assert "memory" not in response.response.lower()


def test_project_issue_recall_no_memory(monkeypatch):
    response = _run_chat(monkeypatch, "why was I frustrated?", {})

    assert "I don't have a clear problem stored yet" in response.response
    assert "Tell me what happened" in response.response
    assert "Assistant:" not in response.response


def test_project_issue_recall_variations_skip_ollama(monkeypatch):
    for message in ("do you know my problem?", "what was I debugging?", "why was I frustrated?"):
        response = _run_chat(
            monkeypatch,
            message,
            {"project_issue": [_memory("Active: User is debugging a backend issue in Dhiti.")]},
        )
        assert "backend issue" in response.response
        assert "Assistant:" not in response.response
        assert "Current User Message" not in response.response
