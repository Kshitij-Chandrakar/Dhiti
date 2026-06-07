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
    async def generate_with_diagnostics(self, _prompt):
        raise AssertionError("Self-memory recall shortcuts should not call Ollama.")


def _memory(content, memory_type):
    return SimpleNamespace(
        id=f"{memory_type}-memory",
        content=content,
        memory_type=memory_type,
        importance_score=0.9,
        similarity_score=0.8,
        ranking_score=1.7,
    )


def _run_chat(monkeypatch, message, memories_by_type):
    _MockMessage.inserted = []

    async def _noop_extract(*_args, **_kwargs):
        return []

    async def _no_semantic_memories(*_args, **_kwargs):
        return []

    async def _load_by_type(_user_id, memory_type):
        return memories_by_type.get(memory_type, [])

    monkeypatch.setattr(chat_router, "Conversation", _MockConversation)
    monkeypatch.setattr(chat_router, "Message", _MockMessage)
    monkeypatch.setattr(chat_router, "extract_and_store_memories", _noop_extract)
    monkeypatch.setattr(chat_router, "_load_user_memories", _no_semantic_memories)
    monkeypatch.setattr(chat_router, "_load_user_memories_by_type", _load_by_type)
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


def test_education_self_question_uses_stored_memory(monkeypatch):
    response = _run_chat(
        monkeypatch,
        "What do I study?",
        {"education": [_memory("User is studying Computer Science", "education")]},
    )

    assert response.response == "You are studying Computer Science."


def test_occupation_self_question_uses_stored_memory(monkeypatch):
    response = _run_chat(
        monkeypatch,
        "What is my occupation?",
        {"occupation": [_memory("User is a software engineer", "occupation")]},
    )

    assert response.response == "Your occupation is software engineer."


def test_profession_self_question_uses_occupation_memory(monkeypatch):
    response = _run_chat(
        monkeypatch,
        "What is my profession?",
        {"occupation": [_memory("User is a software engineer", "occupation")]},
    )

    assert response.response == "Your occupation is software engineer."


def test_missing_occupation_memory_does_not_use_assistant_identity(monkeypatch):
    response = _run_chat(monkeypatch, "What is my occupation?", {})

    assert response.response == "I don't currently have any stored information about your occupation."
    assert "Dhiti is an AI assistant" not in response.response


def test_preference_self_question_uses_stored_memory(monkeypatch):
    response = _run_chat(
        monkeypatch,
        "What language do I like?",
        {"preference": [_memory("User likes Python", "preference")]},
    )

    assert response.response == "Your favorite programming language is Python. I remember you told me that."


def test_favorite_programming_language_question_uses_stored_memory(monkeypatch):
    response = _run_chat(
        monkeypatch,
        "What is my favorite programming language?",
        {"preference": [_memory("User likes Python", "preference")]},
    )

    assert response.response == "Your favorite programming language is Python. I remember you told me that."


def test_dhiti_capability_question_returns_product_answer(monkeypatch):
    response = _run_chat(monkeypatch, "What does Dhiti do?", {})

    assert "AI document and knowledge assistant" in response.response
    assert "Document Mode" in response.response
    assert "conversation history" in response.response
    assert "memory" in response.response
