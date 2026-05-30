from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse, JSONResponse
import traceback
import logging

from app.config import settings
from app.db import init_db
from app.routers.auth import router as auth_router
from app.routers.chat import router as chat_router
from app.routers.conversations import router as conversations_router
from app.routers.memory import router as memory_router

logger = logging.getLogger(__name__)

app = FastAPI(title="Dhiti Backend", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.client_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(conversations_router, prefix="/api/v1/conversations", tags=["conversations"])
app.include_router(chat_router, prefix="/api/v1/chat", tags=["chat"])
app.include_router(memory_router, prefix="/api/v1/memory", tags=["memory"])


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    error_trace = traceback.format_exc()
    logger.error(f"Unhandled exception: {error_trace}")
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": "Internal server error",
            "detail": "Internal server error"
        },
    )


@app.on_event("startup")
async def startup_event() -> None:
    await init_db()


@app.get("/", response_class=PlainTextResponse)
async def root() -> str:
    return "Dhiti backend is running. Use /api/v1/health or auth endpoints."


@app.get("/api/v1/health")
async def health_check() -> dict:
    return {"success": True, "message": "Backend is running"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.port, reload=True)
