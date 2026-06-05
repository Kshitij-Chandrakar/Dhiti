from datetime import datetime, timedelta
from hashlib import sha256
from typing import Any, Dict, Optional

import jwt
from passlib.context import CryptContext
from fastapi import HTTPException, status

from app.config import settings

# Argon2 is easy to run locally and gives strong password hashing by default.
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


def _enforce_bcrypt_password_limit(password: str) -> None:
    # Older password hashes used bcrypt rules, so we still keep this limit.
    if len(password.encode("utf-8")) > 72:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password too long. Maximum supported length is 72 bytes.",
        )


def _build_token_payload(subject: str, expire: datetime, role: Optional[str]) -> Dict[str, Any]:
    payload: Dict[str, Any] = {"sub": subject, "exp": expire}
    if role is not None:
        payload["role"] = role
    return payload


def hash_password(password: str) -> str:
    _enforce_bcrypt_password_limit(password)
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    # Keep verify path resilient; invalid/oversized input simply does not match.
    try:
        _enforce_bcrypt_password_limit(plain_password)
    except HTTPException:
        return False
    return pwd_context.verify(plain_password, hashed_password)


def hash_refresh_token(token: str) -> str:
    # Store a hash of the refresh token instead of the raw token in MongoDB.
    return sha256(token.encode("utf-8")).hexdigest()


def create_access_token(subject: str, expires_delta: Optional[timedelta] = None, role: Optional[str] = None) -> str:
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=settings.jwt_access_token_expire_minutes))
    payload = _build_token_payload(subject, expire, role)
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def create_refresh_token(subject: str, expires_delta: Optional[timedelta] = None, role: Optional[str] = None) -> str:
    expire = datetime.utcnow() + (expires_delta or timedelta(days=settings.jwt_refresh_token_expire_days))
    payload = _build_token_payload(subject, expire, role)
    return jwt.encode(payload, settings.jwt_refresh_secret, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> Dict[str, Any]:
    return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])


def decode_refresh_token(token: str) -> Dict[str, Any]:
    return jwt.decode(token, settings.jwt_refresh_secret, algorithms=[settings.jwt_algorithm])
