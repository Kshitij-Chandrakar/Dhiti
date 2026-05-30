from datetime import datetime
from typing import List, Literal

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, field_validator

from app.models import Conversation, Message, User
from app.routers.auth import get_current_user

router = APIRouter()


class SendMessageRequest(BaseModel):
    conversation_id: str
    message: str
    role: Literal["user", "assistant"] = "user"
    emotion: str = "neutral"

    @field_validator("message")
    @classmethod
    def validate_message_not_empty(cls, value: str) -> str:
        if not value or not value.strip():
            raise ValueError("Message cannot be empty.")
        return value


class MessageResponse(BaseModel):
    id: str
    conversation_id: str
    user_id: str
    role: Literal["user", "assistant"]
    content: str
    emotion: str
    timestamp: datetime


def _to_message_response(message: Message) -> MessageResponse:
    return MessageResponse(
        id=str(message.id),
        conversation_id=message.conversation_id,
        user_id=message.user_id,
        role=message.role,
        content=message.content,
        emotion=message.emotion,
        timestamp=message.timestamp,
    )


@router.post("/message", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
async def send_message(
    request: SendMessageRequest,
    current_user: User = Depends(get_current_user),
) -> MessageResponse:
    try:
        conversation_obj_id = PydanticObjectId(request.conversation_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")

    conversation = await Conversation.get(conversation_obj_id)
    if conversation is None or conversation.user_id != str(current_user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")

    message = Message(
        conversation_id=request.conversation_id,
        user_id=str(current_user.id),
        role=request.role,
        content=request.message,
        emotion=request.emotion,
    )
    await message.insert()

    conversation.updated_at = datetime.utcnow()
    await conversation.save()

    return _to_message_response(message)


@router.get("/messages/{conversation_id}", response_model=List[MessageResponse])
async def get_messages(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
) -> List[MessageResponse]:
    try:
        conversation_obj_id = PydanticObjectId(conversation_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")

    conversation = await Conversation.get(conversation_obj_id)
    if conversation is None or conversation.user_id != str(current_user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")

    messages = await Message.find({"conversation_id": conversation_id, "user_id": str(current_user.id)}).sort(
        "timestamp"
    ).to_list()
    return [_to_message_response(message) for message in messages]
