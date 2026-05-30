from beanie import Document, Indexed
from pydantic import EmailStr, Field
from datetime import datetime
from typing import Literal, Optional


class User(Document):
    username: Indexed(str, unique=True)
    email: Indexed(EmailStr, unique=True)
    password_hash: str
    refresh_token_hash: Optional[str] = None
    role: Literal["user", "admin"] = "user"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = True

    class Settings:
        name = "users"

    class Config:
        json_schema_extra = {
            "example": {
                "username": "jane_doe",
                "email": "jane@example.com",
                "password_hash": "hashed_password",
                "refresh_token_hash": None,
                "role": "user",
                "is_active": True
            }
        }


class Conversation(Document):
    user_id: str
    title: str = "New Conversation"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "conversations"

    class Config:
        json_schema_extra = {
            "example": {
                "user_id": "665ff0c0f1c2bdf3e3a1b0aa",
                "title": "Interview Preparation",
            }
        }


class Message(Document):
    conversation_id: str
    user_id: str
    role: Literal["user", "assistant"] = "user"
    content: str
    emotion: str = "neutral"
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "messages"

    class Config:
        json_schema_extra = {
            "example": {
                "conversation_id": "665ff0c0f1c2bdf3e3a1b0bb",
                "user_id": "665ff0c0f1c2bdf3e3a1b0aa",
                "role": "user",
                "content": "Hello Dhiti",
                "emotion": "neutral",
            }
        }


class Memory(Document):
    user_id: str
    content: str
    memory_type: str
    importance_score: float
    source_conversation_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "memories"

    class Config:
        json_schema_extra = {
            "example": {
                "user_id": "665ff0c0f1c2bdf3e3a1b0aa",
                "content": "User prefers concise answers.",
                "memory_type": "preference",
                "importance_score": 0.9,
                "source_conversation_id": "665ff0c0f1c2bdf3e3a1b0bb",
            }
        }
