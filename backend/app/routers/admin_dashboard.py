from datetime import datetime, timezone
from typing import Any, Literal

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel

from app.models import Conversation, DocumentRecord, Message, User
from app.routers.auth import require_admin

router = APIRouter(dependencies=[Depends(require_admin)])


class AdminDashboardSummaryResponse(BaseModel):
    total_users: int
    active_users: int
    disabled_users: int
    total_conversations: int
    total_messages: int
    total_documents: int


class AdminDashboardRecentUserResponse(BaseModel):
    user_id: str
    email: str
    role: Literal["user", "admin"]
    is_active: bool
    created_at: datetime


def _normalize_user_role(raw_role: Any) -> Literal["user", "admin"]:
    return raw_role if raw_role in {"user", "admin"} else "user"


def _normalize_created_at(raw_created_at: Any) -> datetime:
    if isinstance(raw_created_at, datetime):
        return raw_created_at

    if isinstance(raw_created_at, str):
        try:
            candidate = raw_created_at.replace("Z", "+00:00")
            return datetime.fromisoformat(candidate)
        except ValueError:
            pass

    return datetime.fromtimestamp(0, tz=timezone.utc)


@router.get("/summary", response_model=AdminDashboardSummaryResponse)
async def get_dashboard_summary() -> AdminDashboardSummaryResponse:
    # These numbers power the main admin summary cards.
    total_users = await User.find_all().count()
    active_users = await User.find({"is_active": True}).count()
    disabled_users = await User.find({"is_active": False}).count()
    total_conversations = await Conversation.find_all().count()
    total_messages = await Message.find_all().count()
    total_documents = await DocumentRecord.find_all().count()

    return AdminDashboardSummaryResponse(
        total_users=total_users,
        active_users=active_users,
        disabled_users=disabled_users,
        total_conversations=total_conversations,
        total_messages=total_messages,
        total_documents=total_documents,
    )


@router.get("/recent-users", response_model=list[AdminDashboardRecentUserResponse])
async def get_recent_users(limit: int = Query(default=10, ge=1, le=50)) -> list[AdminDashboardRecentUserResponse]:
    # Pull only the fields needed by the recent users table.
    collection = User.get_pymongo_collection()
    projection = {"_id": 1, "email": 1, "role": 1, "is_active": 1, "created_at": 1}
    raw_users = await collection.find({}, projection).sort("created_at", -1).limit(limit).to_list(length=limit)

    users: list[AdminDashboardRecentUserResponse] = []
    for raw_user in raw_users:
        email = raw_user.get("email")
        if not email:
            continue

        users.append(
            AdminDashboardRecentUserResponse(
                user_id=str(raw_user.get("_id")),
                email=email,
                role=_normalize_user_role(raw_user.get("role")),
                is_active=bool(raw_user.get("is_active", True)),
                created_at=_normalize_created_at(raw_user.get("created_at")),
            )
        )

    return users
