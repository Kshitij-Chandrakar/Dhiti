from datetime import datetime, timezone
import inspect
import logging
from time import perf_counter
from typing import Any, Literal

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr

from app.models import Conversation, DocumentRecord, Memory, Message, User
from app.routers.auth import require_admin
from app.services.rag import get_rag_service

router = APIRouter(dependencies=[Depends(require_admin)])
logger = logging.getLogger(__name__)
SERVICE_STATUS_ONLINE = "online"
SERVICE_STATUS_DEGRADED = "degraded"
SERVICE_STATUS_OFFLINE = "offline"
DEGRADED_LATENCY_MS = 250.0
AUTH_DEGRADED_LATENCY_MS = 150.0


class AdminStatsResponse(BaseModel):
    total_users: int
    total_conversations: int
    total_messages: int
    total_documents: int


class AdminUserResponse(BaseModel):
    user_id: str
    email: EmailStr
    role: Literal["user", "admin"]
    is_active: bool


class AdminUserStatusResponse(BaseModel):
    user_id: str
    is_active: bool


class AdminDeleteUserResponse(BaseModel):
    success: bool
    message: str


class AdminServiceStatusResponse(BaseModel):
    status: Literal["online", "degraded", "offline"]
    label: str
    detail: str
    latency_ms: int | None = None


class AdminSystemStatusResponse(BaseModel):
    backend_api: AdminServiceStatusResponse
    mongodb: AdminServiceStatusResponse
    authentication: AdminServiceStatusResponse
    memory_system: AdminServiceStatusResponse
    rag_engine: AdminServiceStatusResponse
    checked_at: datetime


def _normalize_user_role(raw_role: Any) -> Literal["user", "admin"]:
    return raw_role if raw_role in {"user", "admin"} else "user"


async def _get_user_or_404(user_id: str) -> User:
    try:
        user_obj_id = PydanticObjectId(user_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    user = await User.get(user_obj_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    return user


async def _resolve_maybe_awaitable(value: Any) -> Any:
    if inspect.isawaitable(value):
        return await value
    return value


def _status_from_latency(
    latency_ms: float,
    degraded_threshold_ms: float = DEGRADED_LATENCY_MS,
) -> Literal["online", "degraded"]:
    if latency_ms > degraded_threshold_ms:
        return SERVICE_STATUS_DEGRADED
    return SERVICE_STATUS_ONLINE


def _build_status(
    *,
    label: str,
    detail: str,
    status_value: Literal["online", "degraded", "offline"],
    latency_ms: float | None = None,
) -> AdminServiceStatusResponse:
    normalized_latency = int(round(latency_ms)) if latency_ms is not None else None
    return AdminServiceStatusResponse(
        status=status_value,
        label=label,
        detail=detail,
        latency_ms=normalized_latency,
    )


async def _check_mongodb_status() -> AdminServiceStatusResponse:
    started_at = perf_counter()
    try:
        # A direct ping is enough here because the admin panel only needs a health signal.
        collection = User.get_pymongo_collection()
        database = getattr(collection, "database", None)
        if database is None:
            raise RuntimeError("MongoDB database handle unavailable")
        await _resolve_maybe_awaitable(database.command("ping"))
        latency_ms = (perf_counter() - started_at) * 1000
        return _build_status(
            label="MongoDB",
            detail="Data layer",
            status_value=_status_from_latency(latency_ms),
            latency_ms=latency_ms,
        )
    except Exception as exc:
        logger.warning("Admin system status MongoDB check failed: %s", exc)
        return _build_status(
            label="MongoDB",
            detail="Data layer",
            status_value=SERVICE_STATUS_OFFLINE,
        )


async def _check_memory_status() -> AdminServiceStatusResponse:
    started_at = perf_counter()
    try:
        # We only need a quick read to confirm the memory collection is reachable.
        await _resolve_maybe_awaitable(Memory.find_all().count())
        latency_ms = (perf_counter() - started_at) * 1000
        return _build_status(
            label="Memory System",
            detail="User memories",
            status_value=_status_from_latency(latency_ms),
            latency_ms=latency_ms,
        )
    except Exception as exc:
        logger.warning("Admin system status Memory check failed: %s", exc)
        return _build_status(
            label="Memory System",
            detail="User memories",
            status_value=SERVICE_STATUS_OFFLINE,
        )


async def _check_rag_status() -> AdminServiceStatusResponse:
    started_at = perf_counter()
    try:
        rag_service = get_rag_service()
        collection = getattr(rag_service, "_collection", None)
        if collection is None:
            raise RuntimeError("RAG collection unavailable")

        count_method = getattr(collection, "count", None)
        if callable(count_method):
            # A lightweight count confirms Chroma is reachable without doing a full retrieval.
            await _resolve_maybe_awaitable(count_method())

        latency_ms = (perf_counter() - started_at) * 1000
        return _build_status(
            label="RAG Engine",
            detail="Document retrieval",
            status_value=_status_from_latency(latency_ms),
            latency_ms=latency_ms,
        )
    except Exception as exc:
        logger.warning("Admin system status RAG check failed: %s", exc)
        return _build_status(
            label="RAG Engine",
            detail="Document retrieval",
            status_value=SERVICE_STATUS_OFFLINE,
        )


@router.get("/stats", response_model=AdminStatsResponse)
async def get_admin_stats() -> AdminStatsResponse:
    # Simple dashboard counts for admin cards.
    total_users = await User.find_all().count()
    total_conversations = await Conversation.find_all().count()
    total_messages = await Message.find_all().count()
    total_documents = await DocumentRecord.find_all().count()
    return AdminStatsResponse(
        total_users=total_users,
        total_conversations=total_conversations,
        total_messages=total_messages,
        total_documents=total_documents,
    )


@router.get("/users", response_model=list[AdminUserResponse])
async def list_users() -> list[AdminUserResponse]:
    # Use a lean Mongo query here because the admin table does not need full user documents.
    collection = User.get_pymongo_collection()
    projection = {"_id": 1, "email": 1, "role": 1, "is_active": 1}
    raw_users = await collection.find({}, projection).sort("email", 1).to_list(length=None)

    users: list[AdminUserResponse] = []
    for raw_user in raw_users:
        email = raw_user.get("email")
        if not email:
            continue

        users.append(
            AdminUserResponse(
                user_id=str(raw_user.get("_id")),
                email=email,
                role=_normalize_user_role(raw_user.get("role")),
                is_active=bool(raw_user.get("is_active", True)),
            )
        )

    return users


@router.get("/system/status", response_model=AdminSystemStatusResponse)
async def get_system_status(current_user: User = Depends(require_admin)) -> AdminSystemStatusResponse:
    endpoint_started_at = perf_counter()
    checked_at = datetime.now(timezone.utc)

    mongodb_status = await _check_mongodb_status()
    memory_status = await _check_memory_status()
    rag_status = await _check_rag_status()

    auth_latency_ms = (perf_counter() - endpoint_started_at) * 1000
    auth_status_value = _status_from_latency(auth_latency_ms, degraded_threshold_ms=AUTH_DEGRADED_LATENCY_MS)
    if not getattr(current_user, "email", None) or getattr(current_user, "role", None) != "admin":
        auth_status_value = SERVICE_STATUS_DEGRADED

    total_latency_ms = (perf_counter() - endpoint_started_at) * 1000
    backend_status_value = _status_from_latency(total_latency_ms)

    return AdminSystemStatusResponse(
        backend_api=_build_status(
            label="Backend API",
            detail="Admin endpoints",
            status_value=backend_status_value,
            latency_ms=total_latency_ms,
        ),
        mongodb=mongodb_status,
        authentication=_build_status(
            label="Authentication",
            detail="JWT / RBAC",
            status_value=auth_status_value,
            latency_ms=auth_latency_ms,
        ),
        memory_system=memory_status,
        rag_engine=rag_status,
        checked_at=checked_at,
    )


@router.patch("/users/{user_id}/disable", response_model=AdminUserStatusResponse)
async def disable_user(user_id: str) -> AdminUserStatusResponse:
    # Admins can temporarily block login by marking the account inactive.
    user = await _get_user_or_404(user_id)
    user.is_active = False
    await user.save()
    return AdminUserStatusResponse(user_id=str(user.id), is_active=user.is_active)


@router.patch("/users/{user_id}/enable", response_model=AdminUserStatusResponse)
async def enable_user(user_id: str) -> AdminUserStatusResponse:
    user = await _get_user_or_404(user_id)
    user.is_active = True
    await user.save()
    return AdminUserStatusResponse(user_id=str(user.id), is_active=user.is_active)


@router.delete("/users/{user_id}", response_model=AdminDeleteUserResponse)
async def delete_user(user_id: str) -> AdminDeleteUserResponse:
    user = await _get_user_or_404(user_id)
    # Prevent deleting admin accounts from the panel.
    if user.role == "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot delete admin account")

    await user.delete()
    return AdminDeleteUserResponse(success=True, message="User deleted successfully")
