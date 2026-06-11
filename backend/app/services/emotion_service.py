from __future__ import annotations

import re

EMOTION_CONFIDENCE: dict[str, float] = {
    "sad": 0.85,
    "angry": 0.9,
    "frustrated": 0.82,
    "anxious": 0.84,
    "stressed": 0.83,
    "happy": 0.78,
    "excited": 0.88,
}

SOLVED_PHRASES = [
    "problem is solved",
    "issue is solved",
    "problem solved",
    "issue solved",
    "is solved",
    "solved",
    "fixed",
    "resolved",
    "working now",
    "works now",
    "it worked",
    "error fixed",
    "bug fixed",
    "backend problem is solved",
    "backend is working",
]

EMOTION_RULES: list[tuple[str, tuple[str, ...]]] = [
    (
        "sad",
        (
            "sad",
            "upset",
            "depressed",
            "low",
            "unhappy",
            "failed",
            "failure",
            "disappointed",
            "hurt",
            "crying",
            "broken",
            "lost hope",
        ),
    ),
    ("angry", ("angry", "mad", "furious", "hate", "annoyed", "irritating", "pissed", "useless", "stupid")),
    (
        "frustrated",
        ("frustrated", "stuck", "not working", "again", "bug", "error", "confused", "nothing works", "issue", "problem"),
    ),
    (
        "anxious",
        ("anxious", "scared", "worried", "nervous", "afraid", "panic", "tension", "interview fear", "exam fear"),
    ),
    ("stressed", ("stressed", "pressure", "overwhelmed", "too much work", "burnout", "deadline", "exhausted")),
    (
        "excited",
        (
            "excited",
            "selected",
            "slected",
            "selcted",
            "got selected",
            "got slected",
            "got selcted",
            "got placed",
            "got accepted",
            "cleared interview",
            "cleared the interview",
            "got the offer",
            "got offer",
            "got internship",
            "selected for internship",
            "got job",
            "i won",
            "we won",
            "finally selected",
            "great news",
            "amazing news",
            "won",
            "placed",
            "accepted",
        ),
    ),
    ("happy", ("happy", "glad", "good", "nice", "completed", "solved", "done", "achieved")),
]


def _normalize_message(message: str) -> str:
    normalized = message.lower()
    normalized = re.sub(r"[^a-z0-9'\s]", " ", normalized)
    normalized = re.sub(r"\s+", " ", normalized).strip()
    return normalized


def _contains_any(text: str, phrases: list[str] | tuple[str, ...]) -> bool:
    return any(phrase in text for phrase in phrases)


def detect_emotion(message: str) -> dict[str, float | str]:
    # Keep this detector lightweight and predictable.
    # It is rule-based on purpose, so simple emotional messages get fast responses.
    normalized = _normalize_message(message)
    if not normalized:
        return {"emotion": "neutral", "confidence": 0.5}

    # Treat solved-update messages as positive before generic error words match frustration.
    has_negated_resolution = (
        " not solved" in normalized
        or "not fixed" in normalized
        or "not resolved" in normalized
    )
    if not has_negated_resolution:
        if _contains_any(normalized, SOLVED_PHRASES):
            return {"emotion": "happy", "confidence": 0.75}

    for emotion, keywords in EMOTION_RULES:
        if _contains_any(normalized, keywords):
            return {
                "emotion": emotion,
                "confidence": EMOTION_CONFIDENCE.get(emotion, 0.75),
            }

    return {"emotion": "neutral", "confidence": 0.5}
