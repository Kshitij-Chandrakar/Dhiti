from dataclasses import dataclass
from datetime import datetime
import logging
import re
from typing import Iterable

from app.config import settings
from app.models import Memory
from app.services.memory_retrieval import sync_memory_embedding

logger = logging.getLogger(__name__)


# Default importance values keep important facts like name or goals above small preferences.
MEMORY_IMPORTANCE = {
    "identity": 1.0,
    "goal": 0.95,
    "education": 0.9,
    "occupation": 0.9,
    "preference": 0.8,
    "location": 0.7,
    "relationship": 0.7,
    "custom": 0.5,
}

LOW_VALUE_MESSAGES = {
    "hello",
    "hi",
    "hey",
    "thanks",
    "thank you",
    "good morning",
    "good night",
    "good evening",
    "good afternoon",
    "how are you",
    "how are you doing",
    "whats up",
    "what s up",
}


@dataclass(frozen=True)
class ExtractedMemory:
    content: str
    memory_type: str
    importance_score: float


def _normalize_message(message: str) -> str:
    lowered = message.lower()
    punctuation_spaced = re.sub(r"[^a-z0-9\s']", " ", lowered)
    return re.sub(r"\s+", " ", punctuation_spaced).strip()


def _clean_value(value: str) -> str:
    cleaned = re.sub(r"\s+", " ", value).strip(" .,!?:;\"'")
    return cleaned


def _format_name(value: str) -> str:
    cleaned = _clean_value(value)
    words = [word for word in cleaned.split(" ") if word]
    if not words or len(words) > 3:
        return ""
    if any(not re.fullmatch(r"[a-zA-Z][a-zA-Z'-]*", word) for word in words):
        return ""
    invalid_single_words = {
        "fine",
        "good",
        "okay",
        "ok",
        "happy",
        "sad",
        "stressed",
        "tired",
        "here",
        "back",
        "ready",
        "working",
        "learning",
        "trying",
    }
    if len(words) == 1 and words[0].lower() in invalid_single_words:
        return ""
    return " ".join(word.capitalize() for word in words)


def _format_sentence_value(value: str) -> str:
    cleaned = _clean_value(value)
    if not cleaned:
        return ""
    return cleaned


def _is_low_value(message: str) -> bool:
    normalized = _normalize_message(message).replace("'", "")
    return normalized in LOW_VALUE_MESSAGES


def _is_development_mode() -> bool:
    return str(settings.node_env).strip().lower() != "production"


def _candidate(content: str, memory_type: str) -> ExtractedMemory:
    return ExtractedMemory(
        content=content,
        memory_type=memory_type,
        importance_score=MEMORY_IMPORTANCE[memory_type],
    )


EDUCATION_CONTENT_PATTERNS = (
    re.compile(r"^User is studying\s+(.+)$", re.IGNORECASE),
    re.compile(r"^User studies\s+(.+)$", re.IGNORECASE),
    re.compile(r"^User is a student of\s+(.+)$", re.IGNORECASE),
    re.compile(r"^User's major is\s+(.+)$", re.IGNORECASE),
    re.compile(r"^User is pursuing\s+(.+)$", re.IGNORECASE),
    re.compile(r"^User is doing BTech in\s+(.+)$", re.IGNORECASE),
    re.compile(r"^User is learning\s+(.+)$", re.IGNORECASE),
    re.compile(r"^User is a\s+.+\bstudent\b.*$", re.IGNORECASE),
)

OCCUPATION_CONTENT_PATTERNS = (
    re.compile(r"^User works as a\s+(.+)$", re.IGNORECASE),
    re.compile(r"^User is a\s+.+\b(?:developer|engineer|designer|teacher|doctor|manager|analyst)\b.*$", re.IGNORECASE),
    re.compile(r"^User's job is\s+(.+)$", re.IGNORECASE),
)


def classify_memory_content(content: str, current_type: str | None = None) -> str:
    # This is mainly used to repair older memories that were stored with the wrong type.
    normalized_content = _clean_value(content)
    if not normalized_content:
        return current_type or "custom"

    for pattern in EDUCATION_CONTENT_PATTERNS:
        if pattern.search(normalized_content):
            return "education"

    for pattern in OCCUPATION_CONTENT_PATTERNS:
        if pattern.search(normalized_content):
            return "occupation"

    if current_type:
        return current_type
    return "custom"


def extract_memories_from_message(message: str) -> list[ExtractedMemory]:
    if _is_low_value(message):
        return []

    # Only pull out personal facts that are likely useful in future conversations.
    extracted: list[ExtractedMemory] = []
    normalized = re.sub(r"\s+", " ", message).strip()
    if not normalized:
        return []

    identity_patterns = (
        re.compile(r"^\s*my name is\s+([a-zA-Z][a-zA-Z' -]{0,48})\s*[.!]?\s*$", re.IGNORECASE),
        re.compile(r"^\s*call me\s+([a-zA-Z][a-zA-Z' -]{0,48})\s*[.!]?\s*$", re.IGNORECASE),
    )
    for pattern in identity_patterns:
        match = pattern.search(normalized)
        if match:
            name = _format_name(match.group(1))
            if name:
                extracted.append(_candidate(f"User name is {name}", "identity"))
            break

    pattern_specs = (
        (
            "preference",
            (
                # Preference rules cover both simple likes and more specific favorites.
                (re.compile(r"\bmy favou?rite colou?r is\s+(.+)", re.IGNORECASE), "User favourite color is {value}"),
                (re.compile(r"\bmy favou?rite (?:programming )?language is\s+(.+)", re.IGNORECASE), "User likes {value}"),
                (re.compile(r"\bmy preferred (?:programming )?language is\s+(.+)", re.IGNORECASE), "User likes {value}"),
                (re.compile(r"\bmy preferred colou?r is\s+(.+)", re.IGNORECASE), "User favourite color is {value}"),
                (re.compile(r"\bi like\s+(.+)", re.IGNORECASE), "User likes {value}"),
                (re.compile(r"\bi love\s+(.+)", re.IGNORECASE), "User likes {value}"),
                (re.compile(r"\bi prefer\s+(.+)", re.IGNORECASE), "User prefers {value}"),
                (re.compile(r"\bi dislike\s+(.+)", re.IGNORECASE), "User dislikes {value}"),
                (re.compile(r"\bi don't like\s+(.+)", re.IGNORECASE), "User dislikes {value}"),
                (re.compile(r"\bi do not like\s+(.+)", re.IGNORECASE), "User dislikes {value}"),
            ),
        ),
        (
            "goal",
            (
                (re.compile(r"\bi want to become\s+(.+)", re.IGNORECASE), "User wants to become {value}"),
                (re.compile(r"\bi want to be\s+(.+)", re.IGNORECASE), "User wants to be {value}"),
                (re.compile(r"\bmy goal is to\s+(.+)", re.IGNORECASE), "User wants to {value}"),
            ),
        ),
        (
            "education",
            (
                (re.compile(r"\bi am an?\s+(.+\bstudent\b.*)", re.IGNORECASE), "User is a {value}"),
                (re.compile(r"\bi'm an?\s+(.+\bstudent\b.*)", re.IGNORECASE), "User is a {value}"),
                (re.compile(r"\bi am studying\s+(.+)", re.IGNORECASE), "User is studying {value}"),
                (re.compile(r"\bi'm studying\s+(.+)", re.IGNORECASE), "User is studying {value}"),
                (re.compile(r"\bi am a student of\s+(.+)", re.IGNORECASE), "User is a student of {value}"),
                (re.compile(r"\bi'm a student of\s+(.+)", re.IGNORECASE), "User is a student of {value}"),
                (re.compile(r"\bi study\s+(.+)", re.IGNORECASE), "User studies {value}"),
                (re.compile(r"\bmy major is\s+(.+)", re.IGNORECASE), "User's major is {value}"),
                (re.compile(r"\bi am pursuing\s+(.+)", re.IGNORECASE), "User is pursuing {value}"),
                (re.compile(r"\bi'm pursuing\s+(.+)", re.IGNORECASE), "User is pursuing {value}"),
                (re.compile(r"\bi am doing btech in\s+(.+)", re.IGNORECASE), "User is doing BTech in {value}"),
                (re.compile(r"\bi'm doing btech in\s+(.+)", re.IGNORECASE), "User is doing BTech in {value}"),
                (re.compile(r"\bi am learning\s+(.+)", re.IGNORECASE), "User is learning {value}"),
                (re.compile(r"\bi'm learning\s+(.+)", re.IGNORECASE), "User is learning {value}"),
            ),
        ),
        (
            "occupation",
            (
                (re.compile(r"\bi work as an?\s+(.+)", re.IGNORECASE), "User works as a {value}"),
                (re.compile(r"\bmy job is\s+(.+)", re.IGNORECASE), "User's job is {value}"),
                (re.compile(r"\bi am an?\s+(.+\b(?:developer|engineer|designer|teacher|doctor|manager|analyst)\b.*)", re.IGNORECASE), "User is a {value}"),
                (re.compile(r"\bi'm an?\s+(.+\b(?:developer|engineer|designer|teacher|doctor|manager|analyst)\b.*)", re.IGNORECASE), "User is a {value}"),
            ),
        ),
        (
            "location",
            (
                (re.compile(r"\bi live in\s+(.+)", re.IGNORECASE), "User lives in {value}"),
                (re.compile(r"\bi am from\s+(.+)", re.IGNORECASE), "User is from {value}"),
                (re.compile(r"\bi'm from\s+(.+)", re.IGNORECASE), "User is from {value}"),
            ),
        ),
        (
            "relationship",
            (
                (re.compile(r"\bi have an?\s+(.+\b(?:sister|brother|mother|father|wife|husband|son|daughter|friend)\b.*)", re.IGNORECASE), "User has a {value}"),
                (re.compile(r"\bmy (sister|brother|mother|father|wife|husband|son|daughter|friend) is\s+(.+)", re.IGNORECASE), "User's {value} is {extra}"),
            ),
        ),
    )

    for memory_type, specs in pattern_specs:
        for pattern, template in specs:
            match = pattern.search(normalized)
            if not match:
                continue
            value = _format_sentence_value(match.group(1))
            if not value:
                continue
            if "{extra}" in template:
                extra = _format_sentence_value(match.group(2))
                if not extra:
                    continue
                content = template.format(value=value.lower(), extra=extra)
            else:
                content = template.format(value=value)
            extracted.append(_candidate(content, memory_type))
            break

    unique: dict[str, ExtractedMemory] = {}
    for memory in extracted:
        unique[memory.content.lower()] = memory
    return list(unique.values())


def structured_memory_to_fact(memory: Memory) -> str:
    return str(memory.content).strip()


def get_name_from_memories(memories: Iterable[Memory]) -> str | None:
    for memory in memories:
        if memory.memory_type != "identity":
            continue
        match = re.match(r"^User name is\s+(.+)$", memory.content.strip(), re.IGNORECASE)
        if match:
            return _clean_value(match.group(1))
    return None


def legacy_memory_to_structured(key: str, value: str) -> ExtractedMemory | None:
    normalized_key = key.strip().lower()
    cleaned_value = _clean_value(value)
    if not normalized_key or not cleaned_value:
        return None
    if normalized_key == "name":
        name = _format_name(cleaned_value)
        if not name:
            return None
        return _candidate(f"User name is {name}", "identity")
    label = normalized_key.replace("_", " ")
    return _candidate(f"User {label} is {cleaned_value}", "custom")


async def _memory_exists(user_id: str, content: str) -> bool:
    existing = await Memory.find_one({"user_id": user_id, "content": content})
    return existing is not None


async def store_memory_candidate(
    user_id: str,
    candidate: ExtractedMemory,
    source_conversation_id: str | None = None,
) -> Memory | None:
    if await _memory_exists(user_id, candidate.content):
        return None

    # Store the structured memory in MongoDB first, then index it in Chroma.
    memory = Memory(
        user_id=user_id,
        content=candidate.content,
        memory_type=candidate.memory_type,
        importance_score=candidate.importance_score,
        source_conversation_id=source_conversation_id,
    )
    await memory.insert()
    if _is_development_mode():
        logger.info(
            "memory_stored memory_id=%s user_id=%s memory_type=%s importance_score=%s",
            str(memory.id),
            user_id,
            candidate.memory_type,
            candidate.importance_score,
        )
    sync_memory_embedding(memory)
    return memory


async def extract_and_store_memories(
    user_id: str,
    message: str,
    source_conversation_id: str | None = None,
) -> list[Memory]:
    stored: list[Memory] = []
    for candidate in extract_memories_from_message(message):
        memory = await store_memory_candidate(
            user_id=user_id,
            candidate=candidate,
            source_conversation_id=source_conversation_id,
        )
        if memory is not None:
            stored.append(memory)
    return stored


async def migrate_legacy_memories(user_id: str) -> list[Memory]:
    # Older memory records used key/value fields, so convert them lazily when needed.
    collection = Memory.get_pymongo_collection()
    cursor = collection.find(
        {"user_id": user_id, "key": {"$exists": True}},
        projection={"_id": 0, "key": 1, "value": 1},
    )
    migrated: list[Memory] = []
    for legacy in await cursor.to_list(length=None):
        candidate = legacy_memory_to_structured(
            key=str(legacy.get("key", "")),
            value=str(legacy.get("value", "")),
        )
        if candidate is None:
            continue
        memory = await store_memory_candidate(user_id=user_id, candidate=candidate)
        if memory is not None:
            migrated.append(memory)
    return migrated


async def repair_memory_classifications(user_id: str) -> list[Memory]:
    # If a stored memory looks like education or occupation, fix its type automatically.
    memories = await Memory.find({"user_id": user_id, "key": {"$exists": False}}).to_list()
    repaired: list[Memory] = []
    for memory in memories:
        corrected_type = classify_memory_content(memory.content, memory.memory_type)
        if corrected_type == memory.memory_type:
            continue
        if _is_development_mode():
            logger.info(
                "memory_classification_repaired memory_id=%s from=%s to=%s",
                str(memory.id),
                memory.memory_type,
                corrected_type,
            )
        memory.memory_type = corrected_type
        memory.importance_score = MEMORY_IMPORTANCE.get(corrected_type, memory.importance_score)
        memory.updated_at = datetime.utcnow()
        await memory.save()
        sync_memory_embedding(memory)
        repaired.append(memory)
    return repaired


async def load_structured_memories(user_id: str) -> list[Memory]:
    # Load only the new structured memory records used by the current chat flow.
    await migrate_legacy_memories(user_id)
    await repair_memory_classifications(user_id)
    return await Memory.find({"user_id": user_id, "key": {"$exists": False}}).sort("-importance_score").to_list()
