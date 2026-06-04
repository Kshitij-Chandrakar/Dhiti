from datetime import datetime
from typing import List, Optional

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.models import Memory, User
from app.routers.auth import get_current_user

router = APIRouter()


class CreateMemoryRequest(BaseModel):
    content: str
    memory_type: str
    importance_score: float = Field(ge=0, le=1)
    source_conversation_id: Optional[str] = None


class MemoryResponse(BaseModel):
    id: str
    user_id: str
    content: str
    memory_type: str
    importance_score: float
    source_conversation_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime


def _to_memory_response(memory: Memory) -> MemoryResponse:
    return MemoryResponse(
        id=str(memory.id),
        user_id=memory.user_id,
        content=memory.content,
        memory_type=memory.memory_type,
        importance_score=memory.importance_score,
        source_conversation_id=memory.source_conversation_id,
        created_at=memory.created_at,
        updated_at=memory.updated_at,
    )


@router.post("", response_model=MemoryResponse, status_code=status.HTTP_201_CREATED)
async def create_memory(
    request: CreateMemoryRequest,
    current_user: User = Depends(get_current_user),
) -> MemoryResponse:
    memory = Memory(
        user_id=str(current_user.id),
        content=request.content,
        memory_type=request.memory_type,
        importance_score=request.importance_score,
        source_conversation_id=request.source_conversation_id,
    )
    await memory.insert()
    return _to_memory_response(memory)


@router.get("", response_model=List[MemoryResponse])
async def list_memories(current_user: User = Depends(get_current_user)) -> List[MemoryResponse]:
    memories = await Memory.find({"user_id": str(current_user.id), "key": {"$exists": False}}).sort("-created_at").to_list()
    return [_to_memory_response(memory) for memory in memories]


@router.get("/{memory_id}", response_model=MemoryResponse)
async def get_memory(memory_id: str, current_user: User = Depends(get_current_user)) -> MemoryResponse:
    try:
        memory_obj_id = PydanticObjectId(memory_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Memory not found")

    memory = await Memory.get(memory_obj_id)
    if memory is None or memory.user_id != str(current_user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Memory not found")

    return _to_memory_response(memory)


@router.delete("/{memory_id}")
async def delete_memory(memory_id: str, current_user: User = Depends(get_current_user)) -> dict:
    try:
        memory_obj_id = PydanticObjectId(memory_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Memory not found")

    memory = await Memory.get(memory_obj_id)
    if memory is None or memory.user_id != str(current_user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Memory not found")

    await memory.delete()
    return {"success": True, "message": "Memory deleted successfully"}
