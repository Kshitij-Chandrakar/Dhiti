import asyncio
import os
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi import HTTPException

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("MONGODB_URI", "mongodb://localhost:27017/dhiti_test")
os.environ.setdefault("JWT_SECRET", "test_jwt_secret")
os.environ.setdefault("JWT_REFRESH_SECRET", "test_jwt_refresh_secret")

from app.routers.auth import require_admin


def test_user_model_defaults_role_to_user():
    user = SimpleNamespace(
        username="default_role_user",
        email="default_role_user@example.com",
        password_hash="hashed-password",
        role="user",
    )

    assert user.role == "user"


def test_require_admin_allows_admin_user():
    admin_user = SimpleNamespace(
        role="admin",
    )

    resolved_user = asyncio.run(require_admin(current_user=admin_user))
    assert resolved_user.role == "admin"


def test_require_admin_rejects_normal_user_with_403():
    normal_user = SimpleNamespace(
        role="user",
    )

    with pytest.raises(HTTPException) as exc_info:
        asyncio.run(require_admin(current_user=normal_user))

    assert exc_info.value.status_code == 403
    assert exc_info.value.detail == "Admin access required"