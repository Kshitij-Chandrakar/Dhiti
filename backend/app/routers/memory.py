from datetime import datetime
from typing import List, Optional

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.models import Memory, User
from app.routers.auth import get_current_user
from app.services.memory_extraction import repair_memory_classifications
from app.services.memory_retrieval import delete_memory_embedding, sync_memory_embedding

router = APIRouter()


class CreateMemoryRequest(BaseModel):
    content: str
    memory_type: str
    importance_score: float = Field(ge=0, le=1)
    source_conversation_id: Optional[str] = None


class UpdateMemoryRequest(BaseModel):
    content: Optional[str] = None
    memory_type: Optional[str] = None
    importance_score: Optional[float] = Field(default=None, ge=0, le=1)


class MemoryResponse(BaseModel):
    id: str
    user_id: str
    content: str
    memory_type: str
    importance_score: float
    source_conversation_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime


def _memory_not_found() -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Memory not found")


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


async def _get_user_memory_or_404(memory_id: str, current_user: User) -> Memory:
    try:
        memory_obj_id = PydanticObjectId(memory_id)
    except Exception:
        raise _memory_not_found()

    memory = await Memory.get(memory_obj_id)
    if memory is None or memory.user_id != str(current_user.id):
        raise _memory_not_found()
    return memory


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
    # Keep MongoDB and Chroma in sync when a memory is added manually.
    sync_memory_embedding(memory)
    return _to_memory_response(memory)


@router.get("", response_model=List[MemoryResponse])
async def list_memories(current_user: User = Depends(get_current_user)) -> List[MemoryResponse]:
    # Fix older memory types before showing them in the settings page.
    await repair_memory_classifications(str(current_user.id))
    memories = await Memory.find({"user_id": str(current_user.id), "key": {"$exists": False}}).sort("-created_at").to_list()
    return [_to_memory_response(memory) for memory in memories]


@router.get("/{memory_id}", response_model=MemoryResponse)
async def get_memory(memory_id: str, current_user: User = Depends(get_current_user)) -> MemoryResponse:
    memory = await _get_user_memory_or_404(memory_id, current_user)
    return _to_memory_response(memory)


@router.patch("/{memory_id}", response_model=MemoryResponse)
async def update_memory(
    memory_id: str,
    request: UpdateMemoryRequest,
    current_user: User = Depends(get_current_user),
) -> MemoryResponse:
    memory = await _get_user_memory_or_404(memory_id, current_user)

    if request.content is not None:
        memory.content = request.content
    if request.memory_type is not None:
        memory.memory_type = request.memory_type
    if request.importance_score is not None:
        memory.importance_score = request.importance_score
    memory.updated_at = datetime.utcnow()
    await memory.save()
    # Re-embed the memory whenever the text or type is changed.
    sync_memory_embedding(memory)

    return _to_memory_response(memory)


@router.delete("/{memory_id}")
async def delete_memory(memory_id: str, current_user: User = Depends(get_current_user)) -> dict:
    memory = await _get_user_memory_or_404(memory_id, current_user)

    memory_id_to_delete = str(memory.id)
    user_id = memory.user_id
    await memory.delete()
    delete_memory_embedding(memory_id=memory_id_to_delete, user_id=user_id)
    return {"success": True, "message": "Memory deleted successfully"}
