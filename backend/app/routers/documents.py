from datetime import datetime
from pathlib import Path
from typing import List
from uuid import uuid4

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from pydantic import BaseModel

from app.config import settings
from app.models import DocumentRecord, User
from app.routers.auth import get_current_user
from app.services.rag import get_rag_service

router = APIRouter()

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}
UPLOADS_DIR = Path(__file__).resolve().parents[2] / "uploads"


class DocumentResponse(BaseModel):
    document_id: str
    user_id: str
    filename: str
    original_filename: str
    file_type: str
    file_size: int
    storage_path: str
    upload_date: datetime
    updated_at: datetime


class UploadDocumentResponse(BaseModel):
    document_id: str
    filename: str
    file_type: str
    file_size: int
    upload_date: datetime


def _to_document_response(document: DocumentRecord) -> DocumentResponse:
    return DocumentResponse(
        document_id=str(document.id),
        user_id=document.user_id,
        filename=document.filename,
        original_filename=document.original_filename,
        file_type=document.file_type,
        file_size=document.file_size,
        storage_path=document.storage_path,
        upload_date=document.upload_date,
        updated_at=document.updated_at,
    )


def _to_upload_response(document: DocumentRecord) -> UploadDocumentResponse:
    return UploadDocumentResponse(
        document_id=str(document.id),
        filename=document.filename,
        file_type=document.file_type,
        file_size=document.file_size,
        upload_date=document.upload_date,
    )


@router.post("/upload", response_model=UploadDocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
) -> UploadDocumentResponse:
    original_filename = file.filename or ""
    suffix = Path(original_filename).suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported file type")

    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    generated_filename = f"{uuid4().hex}{suffix}"
    storage_path = UPLOADS_DIR / generated_filename

    max_file_size_bytes = settings.max_file_size_mb * 1024 * 1024
    content = await file.read(max_file_size_bytes + 1)
    if not content:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty")
    if len(content) > max_file_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail=f"Maximum file size is {settings.max_file_size_mb} MB",
        )

    storage_path.write_bytes(content)

    document = DocumentRecord(
        user_id=str(current_user.id),
        filename=generated_filename,
        original_filename=original_filename,
        file_type=suffix,
        file_size=len(content),
        storage_path=str(storage_path),
    )
    await document.insert()

    rag_service = get_rag_service()
    try:
        rag_service.index_document(
            document_id=str(document.id),
            user_id=str(current_user.id),
            file_path=document.storage_path,
            file_type=document.file_type,
        )
    except Exception:
        if storage_path.exists():
            storage_path.unlink()
        await document.delete()
        raise

    return _to_upload_response(document)


@router.get("", response_model=List[DocumentResponse])
async def list_documents(current_user: User = Depends(get_current_user)) -> List[DocumentResponse]:
    documents = await DocumentRecord.find({"user_id": str(current_user.id)}).sort("-upload_date").to_list()
    return [_to_document_response(document) for document in documents]


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document_metadata(document_id: str, current_user: User = Depends(get_current_user)) -> DocumentResponse:
    try:
        document_obj_id = PydanticObjectId(document_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    document = await DocumentRecord.get(document_obj_id)
    if document is None or document.user_id != str(current_user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    return _to_document_response(document)


@router.get("/{document_id}/download")
async def download_document(document_id: str, current_user: User = Depends(get_current_user)) -> FileResponse:
    try:
        document_obj_id = PydanticObjectId(document_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    document = await DocumentRecord.get(document_obj_id)
    if document is None or document.user_id != str(current_user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    file_path = Path(document.storage_path)
    if not file_path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    return FileResponse(path=file_path, filename=document.original_filename)


@router.delete("/{document_id}")
async def delete_document(document_id: str, current_user: User = Depends(get_current_user)) -> dict:
    try:
        document_obj_id = PydanticObjectId(document_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    document = await DocumentRecord.get(document_obj_id)
    if document is None or document.user_id != str(current_user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    file_path = Path(document.storage_path)
    if file_path.exists():
        file_path.unlink()

    rag_service = get_rag_service()
    rag_service.delete_document_chunks(document_id=str(document.id), user_id=str(current_user.id))

    await document.delete()
    return {"success": True, "message": "Document deleted successfully"}
