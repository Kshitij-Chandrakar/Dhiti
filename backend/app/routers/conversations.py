from datetime import datetime
from typing import List

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from app.models import Conversation, Message, User
from app.routers.auth import get_current_user

router = APIRouter()


class CreateConversationRequest(BaseModel):
    title: str = "New Conversation"


class ConversationResponse(BaseModel):
    id: str
    user_id: str
    title: str
    created_at: datetime
    updated_at: datetime


class ConversationDetailResponse(BaseModel):
    conversation: ConversationResponse
    messages: List[dict]


def _to_conversation_response(conversation: Conversation) -> ConversationResponse:
    return ConversationResponse(
        id=str(conversation.id),
        user_id=conversation.user_id,
        title=conversation.title,
        created_at=conversation.created_at,
        updated_at=conversation.updated_at,
    )


@router.post("", response_model=ConversationResponse, status_code=status.HTTP_201_CREATED)
async def create_conversation(
    request: CreateConversationRequest,
    current_user: User = Depends(get_current_user),
) -> ConversationResponse:
    conversation = Conversation(user_id=str(current_user.id), title=request.title)
    await conversation.insert()
    return _to_conversation_response(conversation)


@router.get("", response_model=List[ConversationResponse])
async def list_conversations(current_user: User = Depends(get_current_user)) -> List[ConversationResponse]:
    conversations = await Conversation.find({"user_id": str(current_user.id)}).sort("-updated_at").to_list()
    return [_to_conversation_response(conversation) for conversation in conversations]


@router.get("/{conversation_id}", response_model=ConversationDetailResponse)
async def get_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
) -> ConversationDetailResponse:
    try:
        conversation_obj_id = PydanticObjectId(conversation_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")

    conversation = await Conversation.get(conversation_obj_id)
    if conversation is None or conversation.user_id != str(current_user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")

    messages = await Message.find({"conversation_id": str(conversation.id), "user_id": str(current_user.id)}).sort(
        "timestamp"
    ).to_list()
    message_payload = [
        {
            "id": str(message.id),
            "conversation_id": message.conversation_id,
            "user_id": message.user_id,
            "role": message.role,
            "content": message.content,
            "emotion": message.emotion,
            "timestamp": message.timestamp,
        }
        for message in messages
    ]
    return ConversationDetailResponse(conversation=_to_conversation_response(conversation), messages=message_payload)


@router.delete("/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
) -> dict:
    try:
        conversation_obj_id = PydanticObjectId(conversation_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")

    conversation = await Conversation.get(conversation_obj_id)
    if conversation is None or conversation.user_id != str(current_user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")

    # Cascade delete: remove all messages for this conversation.
    await Message.find({"conversation_id": str(conversation.id)}).delete()
    await conversation.delete()
    return {"success": True, "message": "Conversation deleted successfully"}
