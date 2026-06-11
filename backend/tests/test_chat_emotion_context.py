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


def _setup(monkeypatch):
    async def _noop_extract(*_args, **_kwargs):
        return []

    async def _noop_load_memories(_user_id):
        return []

    monkeypatch.setattr(chat_router, "Conversation", _MockConversation)
    monkeypatch.setattr(chat_router, "Message", _MockMessage)
    monkeypatch.setattr(chat_router, "extract_and_store_memories", _noop_extract)
    monkeypatch.setattr(chat_router, "_load_user_memories", _noop_load_memories)
    monkeypatch.setattr(chat_router, "OllamaService", _MockOllamaService)
    monkeypatch.setattr(chat_router.settings, "max_message_length", 4000)
    monkeypatch.setattr(chat_router.settings, "max_history_messages", 8)
    monkeypatch.setattr(chat_router.settings, "chat_rate_limit_per_minute", 20)
    monkeypatch.setattr(chat_router, "chat_complete_rate_limiter", InMemoryRateLimiter(now_provider=lambda: 1000.0))
    _MockMessage.inserted = []
    _MockOllamaService.messages = []


def test_simple_emotion_shortcuts_skip_ollama(monkeypatch):
    _setup(monkeypatch)

    response = asyncio.run(
        chat_router.complete_chat(
            ChatCompleteRequest(conversation_id=CONVERSATION_ID, message="im a little bit frustrated"),
            current_user=SimpleNamespace(id=USER_ID),
        )
    )

    assert response.response == "Yeah, that can be frustrating. Let’s break it down one step at a time — what part is stuck?"
    assert _MockOllamaService.messages == []


def test_emotion_context_is_added_for_llm_path(monkeypatch):
    _setup(monkeypatch)

    response = asyncio.run(
        chat_router.complete_chat(
            ChatCompleteRequest(
                conversation_id=CONVERSATION_ID,
                message="I got selected and I need help writing a thank-you email.",
            ),
            current_user=SimpleNamespace(id=USER_ID),
        )
    )

    assert response.response == "Mock assistant response"
    messages = _MockOllamaService.messages[0]
    emotion_message = next(message for message in messages if "<emotion_context>" in message["content"])
    assert "emotion: excited" in emotion_message["content"]
    assert "confidence: 0.88" in emotion_message["content"]
    assert "celebrate briefly" in emotion_message["content"]
    assert "do not ask for detailed analysis immediately" in emotion_message["content"]
    assert "Do not sound like a therapist" in emotion_message["content"]
    assert "emotion detected" not in response.response.lower()
    assert response.response.count("?") <= 1


def test_emotion_context_shortens_angry_and_excited_style(monkeypatch):
    _setup(monkeypatch)

    asyncio.run(
        chat_router.complete_chat(
            ChatCompleteRequest(conversation_id=CONVERSATION_ID, message="im feeling very angry"),
            current_user=SimpleNamespace(id=USER_ID),
        )
    )
    assert _MockOllamaService.messages == []
    assert chat_router._build_simple_emotion_response("angry", "im feeling very angry") == "That sounds frustrating. Let’s slow it down and handle the main issue first. What happened?"

    _setup(monkeypatch)
    asyncio.run(
        chat_router.complete_chat(
            ChatCompleteRequest(conversation_id=CONVERSATION_ID, message="i got selected"),
            current_user=SimpleNamespace(id=USER_ID),
        )
    )
    assert _MockOllamaService.messages == []
    assert chat_router._build_simple_emotion_response("excited", "i got selected") == "That’s great news — congratulations! That’s a big win."


def test_simple_emotion_shortcut_not_used_for_real_task(monkeypatch):
    _setup(monkeypatch)

    response = asyncio.run(
        chat_router.complete_chat(
            ChatCompleteRequest(
                conversation_id=CONVERSATION_ID,
                message="i am frustrated because my backend is failing",
            ),
            current_user=SimpleNamespace(id=USER_ID),
        )
    )

    assert response.response == "Mock assistant response"
    assert len(_MockOllamaService.messages) == 1


def test_solved_update_shortcut_skips_ollama(monkeypatch):
    _setup(monkeypatch)

    response = asyncio.run(
        chat_router.complete_chat(
            ChatCompleteRequest(conversation_id=CONVERSATION_ID, message="my backend problem is solved"),
            current_user=SimpleNamespace(id=USER_ID),
        )
    )

    assert response.response == "Great — glad the backend issue is solved. Nice work."
    assert _MockOllamaService.messages == []
    forbidden = (
        "that can be frustrating",
        "what part is stuck",
        "break it down",
        "what happened",
    )
    lowered = response.response.lower()
    for phrase in forbidden:
        assert phrase not in lowered


def test_not_solved_message_does_not_trigger_solved_shortcut(monkeypatch):
    _setup(monkeypatch)

    response = asyncio.run(
        chat_router.complete_chat(
            ChatCompleteRequest(conversation_id=CONVERSATION_ID, message="my backend problem is not solved"),
            current_user=SimpleNamespace(id=USER_ID),
        )
    )

    assert response.response == "Mock assistant response"
    assert len(_MockOllamaService.messages) == 1
    assert response.response != "Great — glad the backend issue is solved. Nice work."


def test_summarize_pdf_does_not_trigger_emotion_shortcut(monkeypatch):
    _setup(monkeypatch)

    response = asyncio.run(
        chat_router.complete_chat(
            ChatCompleteRequest(conversation_id=CONVERSATION_ID, message="summarize this pdf"),
            current_user=SimpleNamespace(id=USER_ID),
        )
    )

    assert response.response == "Mock assistant response"
    assert len(_MockOllamaService.messages) == 1


def test_print_chat_perf_includes_emotion_fields(capsys):
    chat_router._print_chat_perf(
        {
            "api_request_entry_iso": "2026-06-09T00:00:00",
            "api_request_exit_iso": "2026-06-09T00:00:01",
            "emotion_label": "sad",
            "emotion_confidence": 0.85,
        }
    )

    output = capsys.readouterr().out
    assert "emotion_label=sad" in output
    assert "emotion_confidence=0.85" in output
