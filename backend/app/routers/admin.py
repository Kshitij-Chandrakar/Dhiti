from typing import Any, Literal

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr

from app.models import Conversation, DocumentRecord, Message, User
from app.routers.auth import require_admin

router = APIRouter(dependencies=[Depends(require_admin)])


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
