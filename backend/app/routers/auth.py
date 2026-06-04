from typing import Any, Dict, Literal

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr, field_validator

from app.auth import (
    create_access_token,
    create_refresh_token,
    decode_access_token,
    decode_refresh_token,
    hash_password,
    hash_refresh_token,
    verify_password,
)
from app.models import User

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")
ALLOWED_ROLES = {"user", "admin"}


class RegisterRequest(BaseModel):
    username: str
    email: EmailStr
    password: str

    @field_validator("password")
    @classmethod
    def validate_password_bytes(cls, password: str) -> str:
        if len(password.encode("utf-8")) > 72:
            raise ValueError("Password too long. Maximum supported length is 72 bytes.")
        return password


class UserResponse(BaseModel):
    id: str
    username: str
    email: EmailStr
    role: Literal["user", "admin"] = "user"


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class RefreshRequest(BaseModel):
    refresh_token: str


class LogoutRequest(BaseModel):
    refresh_token: str


async def get_current_user(token: str = Depends(oauth2_scheme)) -> User:
    try:
        payload: Dict[str, Any] = decode_access_token(token)
        user_id = payload.get("sub")
        token_role = payload.get("role")
        if user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication credentials")
        if token_role is not None and token_role not in ALLOWED_ROLES:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication credentials")
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication credentials")

    user = await User.get(PydanticObjectId(user_id))
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    # Backward-compatible fallback for legacy records that might miss role.
    if getattr(user, "role", None) is None:
        user.role = token_role if token_role in ALLOWED_ROLES else "user"
    return user


async def require_admin(current_user: User = Depends(get_current_user)) -> User:
    if getattr(current_user, "role", "user") != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return current_user


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(request: RegisterRequest) -> UserResponse:
    # Check if email already exists
    existing_email = await User.find_one({"email": request.email})
    if existing_email:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")
    
    # Check if username already exists
    existing_username = await User.find_one({"username": request.username})
    if existing_username:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already taken")

    user = User(
        username=request.username,
        email=request.email,
        password_hash=hash_password(request.password),
    )
    await user.insert()
    return UserResponse(id=str(user.id), username=user.username, email=user.email, role=user.role)


@router.post("/login", response_model=TokenResponse)
async def login(form_data: OAuth2PasswordRequestForm = Depends()) -> TokenResponse:
    user = await User.find_one({"email": form_data.username})
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid email or password")

    access_token = create_access_token(str(user.id), role=user.role)
    refresh_token = create_refresh_token(str(user.id), role=user.role)
    user.refresh_token_hash = hash_refresh_token(refresh_token)
    await user.save()
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse(
            id=str(user.id),
            username=user.username,
            email=user.email,
            role=getattr(user, "role", "user"),
        ),
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(request: RefreshRequest) -> TokenResponse:
    try:
        payload = decode_refresh_token(request.refresh_token)
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    user = await User.get(PydanticObjectId(user_id))
    if user is None or user.refresh_token_hash != hash_refresh_token(request.refresh_token):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token invalid or expired")

    access_token = create_access_token(str(user.id), role=user.role)
    new_refresh_token = create_refresh_token(str(user.id), role=user.role)
    user.refresh_token_hash = hash_refresh_token(new_refresh_token)
    await user.save()

    return TokenResponse(
        access_token=access_token,
        refresh_token=new_refresh_token,
        user=UserResponse(
            id=str(user.id),
            username=user.username,
            email=user.email,
            role=getattr(user, "role", "user"),
        ),
    )


@router.post("/logout", status_code=status.HTTP_200_OK)
async def logout(request: LogoutRequest) -> dict:
    try:
        payload = decode_refresh_token(request.refresh_token)
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    user = await User.get(PydanticObjectId(user_id))
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    user.refresh_token_hash = None
    await user.save()
    return {"success": True, "message": "Logged out successfully"}


@router.get("/me", response_model=UserResponse)
async def read_current_user(current_user: User = Depends(get_current_user)) -> UserResponse:
    return UserResponse(
        id=str(current_user.id),
        username=current_user.username,
        email=current_user.email,
        role=getattr(current_user, "role", "user"),
    )
