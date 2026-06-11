import os
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("MONGODB_URI", "mongodb://127.0.0.1:27017/dhiti_test")
os.environ.setdefault("JWT_SECRET", "test_jwt_secret")
os.environ.setdefault("JWT_REFRESH_SECRET", "test_jwt_refresh_secret")

from app.services.emotion_service import detect_emotion


def test_detect_emotion_sad():
    result = detect_emotion("I failed my interview")
    assert result == {"emotion": "sad", "confidence": 0.85}


def test_detect_emotion_frustrated():
    result = detect_emotion("This error is so frustrating")
    assert result == {"emotion": "frustrated", "confidence": 0.82}


def test_detect_emotion_anxious():
    result = detect_emotion("I am worried about my exam")
    assert result == {"emotion": "anxious", "confidence": 0.84}


def test_detect_emotion_stressed():
    result = detect_emotion("I have too much work and I am overwhelmed")
    assert result == {"emotion": "stressed", "confidence": 0.83}


def test_detect_emotion_excited():
    result = detect_emotion("I got selected!")
    assert result == {"emotion": "excited", "confidence": 0.88}


def test_detect_emotion_excited_typo_variants():
    assert detect_emotion("i got slected ....") == {"emotion": "excited", "confidence": 0.88}
    assert detect_emotion("i got selcted") == {"emotion": "excited", "confidence": 0.88}
    assert detect_emotion("I got placed!") == {"emotion": "excited", "confidence": 0.88}
    assert detect_emotion("I got accepted!") == {"emotion": "excited", "confidence": 0.88}
    assert detect_emotion("I cleared the interview") == {"emotion": "excited", "confidence": 0.88}
    assert detect_emotion("I got the offer") == {"emotion": "excited", "confidence": 0.88}


def test_detect_emotion_happy():
    result = detect_emotion("I completed my project")
    assert result == {"emotion": "happy", "confidence": 0.78}


def test_detect_emotion_neutral():
    result = detect_emotion("Summarize this PDF")
    assert result == {"emotion": "neutral", "confidence": 0.5}


def test_detect_emotion_solved_phrases_override_frustration():
    assert detect_emotion("my backend problem is solved") == {"emotion": "happy", "confidence": 0.75}
    assert detect_emotion("problem is solved") == {"emotion": "happy", "confidence": 0.75}


def test_detect_emotion_not_solved_does_not_use_solved_override():
    result = detect_emotion("my backend problem is not solved")
    assert result["emotion"] in {"frustrated", "neutral"}
