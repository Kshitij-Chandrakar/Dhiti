import asyncio
import os
import sys
from datetime import datetime
from pathlib import Path
from types import SimpleNamespace

import pytest

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("MONGODB_URI", "mongodb://127.0.0.1:27017/dhiti_test")
os.environ.setdefault("JWT_SECRET", "test_jwt_secret")
os.environ.setdefault("JWT_REFRESH_SECRET", "test_jwt_refresh_secret")

from app.routers import chat as chat_router
from app.routers import memory as memory_router
from app.services import memory_extraction
from app.services.memory_extraction import (
    classify_memory_content,
    extract_and_store_memories,
    extract_memories_from_message,
    legacy_memory_to_structured,
    migrate_legacy_memories,
    repair_memory_classifications,
)


def _single_memory(message):
    memories = extract_memories_from_message(message)
    assert len(memories) == 1
    return memories[0]


def test_identity_extraction():
    memory = _single_memory("My name is Kshitij.")
    assert memory.content == "User name is Kshitij"
    assert memory.memory_type == "identity"
    assert memory.importance_score == 1.0


@pytest.mark.parametrize(
    ("message", "expected_name"),
    [
        ("im sam", "Sam"),
        ("i'm sam", "Sam"),
        ("i am sam", "Sam"),
        ("call me sam", "Sam"),
        ("this is sam", "Sam"),
        ("myself sam", "Sam"),
    ],
)
def test_informal_identity_extraction(message, expected_name):
    memory = _single_memory(message)
    assert memory.content == f"User name is {expected_name}"
    assert memory.memory_type == "identity"
    assert memory.importance_score == 1.0


def test_identity_question_does_not_create_name_memory():
    assert extract_memories_from_message("Do you know my name is Gramy?") == []


@pytest.mark.parametrize("message", ["im sad", "im frustrated", "im angry", "im stressed", "im tired", "im debugging"])
def test_informal_identity_false_positives_do_not_create_name_memory(message):
    assert extract_memories_from_message(message) == []


def test_preference_extraction():
    memory = _single_memory("My favorite language is Python.")
    assert memory.content == "User likes Python"
    assert memory.memory_type == "preference"
    assert memory.importance_score == 0.8


def test_british_favourite_color_extraction():
    memory = _single_memory("My favourite color is blue.")
    assert memory.content == "User favourite color is blue"
    assert memory.memory_type == "preference"
    assert memory.importance_score == 0.8


def test_preferred_programming_language_extraction():
    memory = _single_memory("My preferred programming language is Python.")
    assert memory.content == "User likes Python"
    assert memory.memory_type == "preference"
    assert memory.importance_score == 0.8


def test_dislike_extraction():
    memory = _single_memory("I don't like Java.")
    assert memory.content == "User dislikes Java"
    assert memory.memory_type == "preference"
    assert memory.importance_score == 0.8


def test_goal_extraction():
    memory = _single_memory("I want to become an AI engineer.")
    assert memory.content == "User wants to become an AI engineer"
    assert memory.memory_type == "goal"
    assert memory.importance_score == 0.95


def test_education_extraction():
    memory = _single_memory("I am a CSE student.")
    assert memory.content == "User is a CSE student"
    assert memory.memory_type == "education"
    assert memory.importance_score == 0.9


def test_computer_science_student_extraction():
    memory = _single_memory("I am a Computer Science student.")
    assert memory.content == "User is a Computer Science student"
    assert memory.memory_type == "education"
    assert memory.importance_score == 0.9


def test_studying_extraction():
    memory = _single_memory("I am studying Computer Science.")
    assert memory.content == "User is studying Computer Science"
    assert memory.memory_type == "education"
    assert memory.importance_score == 0.9


def test_study_extraction():
    memory = _single_memory("I study Computer Science.")
    assert memory.content == "User studies Computer Science"
    assert memory.memory_type == "education"
    assert memory.importance_score == 0.9


def test_major_extraction():
    memory = _single_memory("My major is Computer Science.")
    assert memory.content == "User's major is Computer Science"
    assert memory.memory_type == "education"
    assert memory.importance_score == 0.9


def test_pursuing_extraction():
    memory = _single_memory("I am pursuing BTech in Computer Science.")
    assert memory.content == "User is pursuing BTech in Computer Science"
    assert memory.memory_type == "education"
    assert memory.importance_score == 0.9


def test_btech_extraction():
    memory = _single_memory("I am doing BTech in Computer Science.")
    assert memory.content == "User is doing BTech in Computer Science"
    assert memory.memory_type == "education"
    assert memory.importance_score == 0.9


def test_learning_extraction():
    memory = _single_memory("I am learning Computer Science.")
    assert memory.content == "User is learning Computer Science"
    assert memory.memory_type == "education"
    assert memory.importance_score == 0.9


def test_occupation_extraction():
    memory = _single_memory("I work as a software developer.")
    assert memory.content == "User works as a software developer"
    assert memory.memory_type == "occupation"
    assert memory.importance_score == 0.9


def test_software_engineer_extraction():
    memory = _single_memory("I am a software engineer.")
    assert memory.content == "User is a software engineer"
    assert memory.memory_type == "occupation"
    assert memory.importance_score == 0.9


def test_backend_developer_extraction():
    memory = _single_memory("I work as a backend developer.")
    assert memory.content == "User works as a backend developer"
    assert memory.memory_type == "occupation"
    assert memory.importance_score == 0.9


def test_backend_developer_identity_style_extraction():
    memory = _single_memory("I am a backend developer.")
    assert memory.content == "User is a backend developer"
    assert memory.memory_type == "occupation"
    assert memory.importance_score == 0.9


def test_job_extraction():
    memory = _single_memory("My job is backend developer.")
    assert memory.content == "User's job is backend developer"
    assert memory.memory_type == "occupation"
    assert memory.importance_score == 0.9


def test_location_extraction():
    memory = _single_memory("I live in Raigarh.")
    assert memory.content == "User lives in Raigarh"
    assert memory.memory_type == "location"
    assert memory.importance_score == 0.7


def test_relationship_extraction():
    memory = _single_memory("I have a younger sister.")
    assert memory.content == "User has a younger sister"
    assert memory.memory_type == "relationship"
    assert memory.importance_score == 0.7


@pytest.mark.parametrize("message", ["hello", "hi", "thanks", "good morning", "good night", "how are you"])
def test_low_value_messages_do_not_create_memories(message):
    assert extract_memories_from_message(message) == []


def test_project_issue_extraction_backend_failure():
    memory = _single_memory("i am frustrated because my backend is failing")
    assert memory.content == "Active: User is debugging a backend issue in Dhiti."
    assert memory.memory_type == "project_issue"
    assert memory.importance_score == 0.88


def test_project_issue_extraction_mongodb_connection():
    memory = _single_memory("mongodb is not connecting")
    assert memory.content == "Active: User is debugging a MongoDB connection issue in Dhiti."
    assert memory.memory_type == "project_issue"
    assert memory.importance_score == 0.88


def test_project_issue_extraction_resolved_issue():
    memory = _single_memory("my backend problem is solved")
    assert memory.content == "Resolved: User's backend issue in Dhiti was solved."
    assert memory.memory_type == "project_issue"
    assert memory.importance_score == 0.88


def test_project_issue_extraction_generic_resolution():
    memory = _single_memory("the issue is fixed")
    assert memory.content == "Resolved: User's project issue in Dhiti was fixed."
    assert memory.memory_type == "project_issue"
    assert memory.importance_score == 0.88


def test_negated_resolution_stays_active_issue():
    memory = _single_memory("my backend problem is not solved")
    assert memory.content == "Active: User is debugging a backend issue in Dhiti."
    assert memory.memory_type == "project_issue"
    assert memory.importance_score == 0.88


def test_temporary_emotion_only_message_does_not_create_project_issue_memory():
    assert extract_memories_from_message("i am frustrated") == []


class _FakeMemory:
    records = []
    legacy_records = []

    def __init__(
        self,
        user_id,
        content,
        memory_type,
        importance_score,
        source_conversation_id=None,
    ):
        self.id = f"memory-{len(self.records) + 1}"
        self.user_id = user_id
        self.content = content
        self.memory_type = memory_type
        self.importance_score = importance_score
        self.source_conversation_id = source_conversation_id
        self.created_at = datetime.utcnow()
        self.updated_at = datetime.utcnow()

    async def insert(self):
        self.records.append(self)

    async def save(self):
        self.updated_at = datetime.utcnow()

    async def delete(self):
        type(self).records = [record for record in type(self).records if record is not self]

    @classmethod
    async def get(cls, _memory_id):
        return cls.records[0] if cls.records else None

    @classmethod
    async def find_one(cls, query):
        for record in cls.records:
            if record.user_id == query.get("user_id") and record.content == query.get("content"):
                return record
        return None

    @classmethod
    def find(cls, query):
        user_id = query.get("user_id")
        records = [record for record in cls.records if record.user_id == user_id]
        return _FakeMemoryQuery(records)

    @classmethod
    def get_pymongo_collection(cls):
        return _FakeLegacyCollection(cls.legacy_records)


class _FakeMemoryQuery:
    def __init__(self, records):
        self.records = records

    def sort(self, *_args):
        return self

    async def to_list(self, length=None):
        return list(self.records)


class _FakeLegacyCollection:
    def __init__(self, records):
        self.records = records

    def find(self, *_args, **_kwargs):
        return _FakeLegacyCursor(self.records)


class _FakeLegacyCursor:
    def __init__(self, records):
        self.records = records

    async def to_list(self, length=None):
        return list(self.records)


def test_duplicate_prevention(monkeypatch):
    _FakeMemory.records = []
    _FakeMemory.legacy_records = []
    monkeypatch.setattr(memory_extraction, "Memory", _FakeMemory)
    monkeypatch.setattr(memory_extraction, "sync_memory_embedding", lambda _memory: None)

    asyncio.run(extract_and_store_memories("user-1", "I like Python.", "conversation-1"))
    asyncio.run(extract_and_store_memories("user-1", "I like Python.", "conversation-1"))

    assert len(_FakeMemory.records) == 1
    assert _FakeMemory.records[0].content == "User likes Python"


def test_legacy_memory_conversion_shape():
    memory = legacy_memory_to_structured("name", "Kshitij")
    assert memory.content == "User name is Kshitij"
    assert memory.memory_type == "identity"
    assert memory.importance_score == 1.0


def test_legacy_memory_migration(monkeypatch):
    _FakeMemory.records = []
    _FakeMemory.legacy_records = [{"key": "name", "value": "Kshitij"}]
    monkeypatch.setattr(memory_extraction, "Memory", _FakeMemory)
    monkeypatch.setattr(memory_extraction, "sync_memory_embedding", lambda _memory: None)

    migrated = asyncio.run(migrate_legacy_memories("user-1"))

    assert len(migrated) == 1
    assert len(_FakeMemory.records) == 1
    assert _FakeMemory.records[0].content == "User name is Kshitij"


def test_classify_memory_content_identifies_education():
    assert classify_memory_content("User is studying Computer Science", "custom") == "education"


def test_classify_memory_content_identifies_occupation():
    assert classify_memory_content("User works as a backend developer", "custom") == "occupation"
    assert classify_memory_content("User is a software engineer", "custom") == "occupation"


def test_repair_memory_classification(monkeypatch):
    _FakeMemory.records = [
        _FakeMemory(
            user_id="user-1",
            content="User is studying Computer Science",
            memory_type="custom",
            importance_score=0.5,
        )
    ]
    monkeypatch.setattr(memory_extraction, "Memory", _FakeMemory)
    monkeypatch.setattr(memory_extraction, "sync_memory_embedding", lambda _memory: None)

    repaired = asyncio.run(repair_memory_classifications("user-1"))

    assert len(repaired) == 1
    assert _FakeMemory.records[0].memory_type == "education"
    assert _FakeMemory.records[0].importance_score == 0.9


def test_prompt_memory_injection_uses_structured_memory_content():
    memory = SimpleNamespace(content="User likes Python", memory_type="preference")
    facts = chat_router._build_known_user_facts([memory])
    messages = chat_router._build_chat_messages(
        history=[],
        retrieved_context=[],
        current_message="What programming language do I like?",
        known_user_facts=facts,
    )
    memory_message = next(message for message in messages if "<user_memory>" in message["content"])

    assert "- User likes Python" in memory_message["content"]


def test_name_recall_uses_structured_identity_memory():
    memory = SimpleNamespace(content="User name is Kshitij", memory_type="identity")
    assert chat_router._get_name_memory_value([memory]) == "Kshitij"


def test_patch_memory_endpoint_updates_owned_memory(monkeypatch):
    _FakeMemory.records = [
        _FakeMemory(
            user_id="user-1",
            content="User likes Python",
            memory_type="preference",
            importance_score=0.8,
        )
    ]
    monkeypatch.setattr(memory_router, "Memory", _FakeMemory)
    monkeypatch.setattr(memory_router, "sync_memory_embedding", lambda _memory: None)

    response = asyncio.run(
        memory_router.update_memory(
            memory_id="665ff0c0f1c2bdf3e3a1b0bb",
            request=memory_router.UpdateMemoryRequest(
                content="User likes TypeScript",
                memory_type="preference",
                importance_score=0.85,
            ),
            current_user=SimpleNamespace(id="user-1"),
        )
    )

    assert response.content == "User likes TypeScript"
    assert response.memory_type == "preference"
    assert response.importance_score == 0.85


def test_create_memory_endpoint_uses_authenticated_user_id(monkeypatch):
    created_embeddings = []
    _FakeMemory.records = []
    monkeypatch.setattr(memory_router, "Memory", _FakeMemory)
    monkeypatch.setattr(memory_router, "sync_memory_embedding", lambda memory: created_embeddings.append(memory))

    response = asyncio.run(
        memory_router.create_memory(
            request=memory_router.CreateMemoryRequest(
                content="User likes Python",
                memory_type="preference",
                importance_score=0.8,
            ),
            current_user=SimpleNamespace(id="user-42"),
        )
    )

    assert response.user_id == "user-42"
    assert _FakeMemory.records[0].user_id == "user-42"
    assert _FakeMemory.records[0].memory_type == "preference"
    assert len(created_embeddings) == 1
