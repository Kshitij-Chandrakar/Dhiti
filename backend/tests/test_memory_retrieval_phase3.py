import asyncio
import math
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
from app.routers import memory as memory_router
from app.services.memory_retrieval import MemoryRetrievalService, MEMORY_COLLECTION_NAME


class _FakeEmbedder:
    def encode(self, texts):
        return [self._vector(text) for text in texts]

    def _vector(self, text):
        lowered = text.lower()
        if "borderline-python-memory" in lowered:
            return [0.0, 0.0]
        if any(term in lowered for term in ("python", "programming", "language", "name", "blue")):
            return [1.0, 0.0]
        if any(term in lowered for term in ("career", "engineer", "goal")):
            return [0.0, 1.0]
        return [0.0, 0.0]


class _FakeCollection:
    def __init__(self):
        self.records = {}
        self.deleted = []

    def upsert(self, ids, embeddings, documents, metadatas):
        for memory_id, embedding, document, metadata in zip(ids, embeddings, documents, metadatas):
            self.records[memory_id] = {
                "embedding": embedding,
                "document": document,
                "metadata": metadata,
            }

    def delete(self, ids, where=None):
        for memory_id in ids:
            record = self.records.get(memory_id)
            if record is None:
                continue
            if where and record["metadata"].get("user_id") != where.get("user_id"):
                continue
            self.deleted.append(memory_id)
            del self.records[memory_id]

    def get(self, where=None, include=None):
        ids = []
        metadatas = []
        for memory_id, record in self.records.items():
            if where and record["metadata"].get("user_id") != where.get("user_id"):
                continue
            ids.append(memory_id)
            metadatas.append(record["metadata"])
        return {"ids": ids, "metadatas": metadatas}

    def query(self, query_embeddings, n_results, where=None, include=None):
        query_embedding = query_embeddings[0]
        scored = []
        for memory_id, record in self.records.items():
            if where and record["metadata"].get("user_id") != where.get("user_id"):
                continue
            distance = math.sqrt(
                sum((left - right) ** 2 for left, right in zip(query_embedding, record["embedding"]))
            )
            scored.append((distance, memory_id, record))
        scored.sort(key=lambda item: item[0])
        selected = scored[:n_results]
        return {
            "ids": [[memory_id for _, memory_id, _ in selected]],
            "documents": [[record["document"] for _, _, record in selected]],
            "metadatas": [[record["metadata"] for _, _, record in selected]],
            "distances": [[distance for distance, _, _ in selected]],
        }


class _FakeMemory:
    records = []

    def __init__(
        self,
        user_id="user-1",
        content="User likes Python",
        memory_type="preference",
        importance_score=0.8,
        memory_id="memory-1",
    ):
        self.id = memory_id
        self.user_id = user_id
        self.content = content
        self.memory_type = memory_type
        self.importance_score = importance_score
        self.source_conversation_id = None
        self.created_at = datetime.utcnow()
        self.updated_at = datetime.utcnow()

    async def insert(self):
        type(self).records.append(self)

    async def save(self):
        self.updated_at = datetime.utcnow()

    async def delete(self):
        type(self).records = [record for record in type(self).records if record is not self]

    @classmethod
    async def get(cls, _memory_id):
        return cls.records[0] if cls.records else None

    @classmethod
    def find(cls, query):
        user_id = query.get("user_id")
        return _FakeMemoryQuery([record for record in cls.records if record.user_id == user_id])


class _FakeMemoryQuery:
    def __init__(self, records):
        self.records = records

    async def to_list(self, length=None):
        return list(self.records)


def _service_with_records(records):
    collection = _FakeCollection()
    service = MemoryRetrievalService(embedder=_FakeEmbedder(), collection=collection)
    for record in records:
        service.upsert_memory(record)
    return service, collection


def test_memory_collection_name_is_dedicated():
    assert MEMORY_COLLECTION_NAME == "dhiti_user_memories"


def test_memory_embedding_creation():
    memory = _FakeMemory(content="User likes Python", memory_id="memory-python")
    service, collection = _service_with_records([memory])

    assert collection.records["memory-python"]["document"] == "User likes Python"
    metadata = collection.records["memory-python"]["metadata"]
    assert metadata["memory_id"] == "memory-python"
    assert metadata["user_id"] == "user-1"
    assert metadata["memory_type"] == "preference"
    assert metadata["importance_score"] == 0.8
    assert "created_at" in metadata
    assert service is not None


def test_memory_update_synchronization(monkeypatch):
    synced = []
    _FakeMemory.records = [_FakeMemory(content="User likes Python", memory_id="memory-1")]
    monkeypatch.setattr(memory_router, "Memory", _FakeMemory)
    monkeypatch.setattr(memory_router, "sync_memory_embedding", lambda memory: synced.append(memory.content))

    response = asyncio.run(
        memory_router.update_memory(
            memory_id="665ff0c0f1c2bdf3e3a1b0bb",
            request=memory_router.UpdateMemoryRequest(content="User likes TypeScript"),
            current_user=SimpleNamespace(id="user-1"),
        )
    )

    assert response.content == "User likes TypeScript"
    assert synced == ["User likes TypeScript"]


def test_memory_deletion_synchronization(monkeypatch):
    deleted = []
    _FakeMemory.records = [_FakeMemory(content="User likes Python", memory_id="memory-1")]
    monkeypatch.setattr(memory_router, "Memory", _FakeMemory)
    monkeypatch.setattr(
        memory_router,
        "delete_memory_embedding",
        lambda memory_id, user_id=None: deleted.append((memory_id, user_id)),
    )

    response = asyncio.run(
        memory_router.delete_memory(
            memory_id="665ff0c0f1c2bdf3e3a1b0bb",
            current_user=SimpleNamespace(id="user-1"),
        )
    )

    assert response["success"] is True
    assert deleted == [("memory-1", "user-1")]


def test_semantic_retrieval_returns_relevant_memory(monkeypatch):
    memory = _FakeMemory(content="User likes Python", memory_id="memory-python")
    service, _ = _service_with_records([memory])
    monkeypatch.setattr("app.services.memory_retrieval.Memory", _FakeMemory)
    _FakeMemory.records = [memory]

    results = asyncio.run(
        service.retrieve_relevant_memories(
            user_id="user-1",
            query="What programming language do I enjoy using?",
            min_similarity_score=0.55,
        )
    )

    assert [result.content for result in results] == ["User likes Python"]


def test_programming_language_recall_with_default_threshold(monkeypatch):
    memory = _FakeMemory(content="User likes Python", memory_id="memory-python")
    service, _ = _service_with_records([memory])
    monkeypatch.setattr("app.services.memory_retrieval.Memory", _FakeMemory)
    _FakeMemory.records = [memory]

    results = asyncio.run(
        service.retrieve_relevant_memories(
            user_id="user-1",
            query="What programming language do I like?",
        )
    )

    assert [result.content for result in results] == ["User likes Python"]


def test_favorite_color_recall_with_default_threshold(monkeypatch):
    memory = _FakeMemory(content="User favourite color is blue", memory_id="memory-blue")
    service, _ = _service_with_records([memory])
    monkeypatch.setattr("app.services.memory_retrieval.Memory", _FakeMemory)
    _FakeMemory.records = [memory]

    results = asyncio.run(
        service.retrieve_relevant_memories(
            user_id="user-1",
            query="What is my favourite color?",
        )
    )

    assert [result.content for result in results] == ["User favourite color is blue"]


def test_lower_threshold_keeps_short_preference_memory(monkeypatch):
    memory = _FakeMemory(content="borderline-python-memory", memory_id="memory-borderline")
    service, _ = _service_with_records([memory])
    monkeypatch.setattr("app.services.memory_retrieval.Memory", _FakeMemory)
    _FakeMemory.records = [memory]

    filtered = asyncio.run(
        service.retrieve_relevant_memories(
            user_id="user-1",
            query="What programming language do I like?",
            min_similarity_score=0.55,
        )
    )
    accepted = asyncio.run(
        service.retrieve_relevant_memories(
            user_id="user-1",
            query="What programming language do I like?",
            min_similarity_score=0.25,
        )
    )

    assert filtered == []
    assert [result.content for result in accepted] == ["borderline-python-memory"]


def test_similarity_threshold_filters_unrelated_memory(monkeypatch):
    memory = _FakeMemory(content="User wants to become an AI engineer", memory_type="goal", importance_score=0.95)
    service, _ = _service_with_records([memory])
    monkeypatch.setattr("app.services.memory_retrieval.Memory", _FakeMemory)
    _FakeMemory.records = [memory]

    results = asyncio.run(
        service.retrieve_relevant_memories(
            user_id="user-1",
            query="What programming language do I enjoy using?",
            min_similarity_score=0.55,
        )
    )

    assert results == []


def test_importance_score_ranking(monkeypatch):
    high_importance = _FakeMemory(
        content="User name is Kshitij",
        memory_type="identity",
        importance_score=1.0,
        memory_id="memory-name",
    )
    low_importance = _FakeMemory(
        content="User likes blue",
        memory_type="preference",
        importance_score=0.5,
        memory_id="memory-blue",
    )
    service, _ = _service_with_records([low_importance, high_importance])
    monkeypatch.setattr("app.services.memory_retrieval.Memory", _FakeMemory)
    _FakeMemory.records = [low_importance, high_importance]

    results = asyncio.run(
        service.retrieve_relevant_memories(
            user_id="user-1",
            query="What is my name?",
            min_similarity_score=0.55,
        )
    )

    assert results[0].content == "User name is Kshitij"


def test_user_isolation(monkeypatch):
    user_memory = _FakeMemory(user_id="user-1", content="User likes Python", memory_id="memory-user-1")
    other_memory = _FakeMemory(user_id="user-2", content="User likes Python", memory_id="memory-user-2")
    service, _ = _service_with_records([user_memory, other_memory])
    monkeypatch.setattr("app.services.memory_retrieval.Memory", _FakeMemory)
    _FakeMemory.records = [user_memory, other_memory]

    results = asyncio.run(
        service.retrieve_relevant_memories(
            user_id="user-1",
            query="What programming language do I enjoy using?",
            min_similarity_score=0.55,
        )
    )

    assert [result.memory_id for result in results] == ["memory-user-1"]


def test_prompt_injection_with_retrieved_memories():
    messages = chat_router._build_chat_messages(
        history=[],
        retrieved_context=[],
        current_message="What programming language do I enjoy?",
        known_user_facts=["User likes Python", "User is a CSE student"],
    )
    memory_message = next(message for message in messages if "<user_memory>" in message["content"])

    assert "- User likes Python" in memory_message["content"]
    assert "- User is a CSE student" in memory_message["content"]
    assert "Known User Facts:" not in memory_message["content"]


def test_prompt_injection_with_favorite_color_memory():
    messages = chat_router._build_chat_messages(
        history=[],
        retrieved_context=[],
        current_message="What is my favourite color?",
        known_user_facts=["User favourite color is blue"],
    )
    memory_message = next(message for message in messages if "<user_memory>" in message["content"])

    assert "- User favourite color is blue" in memory_message["content"]


def test_no_memory_fallback_omits_memory_section():
    messages = chat_router._build_chat_messages(
        history=[],
        retrieved_context=[],
        current_message="Tell me about WiFi.",
        known_user_facts=[],
    )

    assert not any("<user_memory>" in message["content"] for message in messages)


def test_chat_memory_loader_uses_current_user_message(monkeypatch):
    calls = []

    async def _fake_retrieve(user_id, query, limit):
        calls.append((user_id, query, limit))
        return [SimpleNamespace(content="User likes Python", memory_type="preference")]

    async def _fake_migrate(_user_id):
        return []

    monkeypatch.setattr(chat_router, "retrieve_relevant_memories", _fake_retrieve)
    monkeypatch.setattr(chat_router, "migrate_legacy_memories", _fake_migrate)

    token = chat_router._memory_query_context.set("What programming language do I enjoy using?")
    try:
        memories = asyncio.run(chat_router._load_user_memories("user-1"))
    finally:
        chat_router._memory_query_context.reset(token)

    assert calls == [("user-1", "What programming language do I enjoy using?", 5)]
    assert memories[0].content == "User likes Python"


def test_chat_memory_loader_falls_back_to_high_importance_memories(monkeypatch):
    async def _fake_retrieve(user_id, query, limit):
        return []

    async def _fake_migrate(_user_id):
        return []

    async def _fake_load_structured(_user_id):
        return [
            SimpleNamespace(content="User name is Kshitij", memory_type="identity", importance_score=1.0),
            SimpleNamespace(content="User likes Python", memory_type="preference", importance_score=0.8),
            SimpleNamespace(content="User lives in Raigarh", memory_type="location", importance_score=0.7),
        ]

    monkeypatch.setattr(chat_router, "retrieve_relevant_memories", _fake_retrieve)
    monkeypatch.setattr(chat_router, "migrate_legacy_memories", _fake_migrate)
    monkeypatch.setattr(chat_router, "load_structured_memories", _fake_load_structured)

    token = chat_router._memory_query_context.set("What language do I like?")
    try:
        memories = asyncio.run(chat_router._load_user_memories("user-1"))
    finally:
        chat_router._memory_query_context.reset(token)

    assert [memory.content for memory in memories] == ["User name is Kshitij", "User likes Python"]


def test_cross_session_memory_recall_via_semantic_retrieval(monkeypatch):
    memory = _FakeMemory(content="User wants to become an AI engineer", memory_type="goal", importance_score=0.95)
    service, _ = _service_with_records([memory])
    monkeypatch.setattr("app.services.memory_retrieval.Memory", _FakeMemory)
    _FakeMemory.records = [memory]

    results = asyncio.run(
        service.retrieve_relevant_memories(
            user_id="user-1",
            query="What career am I working toward?",
            min_similarity_score=0.55,
        )
    )

    assert [result.content for result in results] == ["User wants to become an AI engineer"]
