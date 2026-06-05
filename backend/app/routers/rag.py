from typing import List

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.models import User
from app.routers.auth import get_current_user
from app.services.rag import get_rag_service

router = APIRouter()


class RAGSearchRequest(BaseModel):
    query: str = Field(min_length=1)
    top_k: int = Field(default=5, ge=1, le=20)


class RAGSearchResult(BaseModel):
    chunk_text: str
    document_id: str
    similarity_score: float


@router.post("/search", response_model=List[RAGSearchResult])
async def search_rag(
    request: RAGSearchRequest,
    current_user: User = Depends(get_current_user),
) -> List[RAGSearchResult]:
    # Search only inside the current user's uploaded document chunks.
    rag_service = get_rag_service()
    results = rag_service.search(query=request.query, user_id=str(current_user.id), limit=request.top_k)
    return [RAGSearchResult(**item) for item in results]
