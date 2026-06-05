from pydantic import AnyHttpUrl, Field
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Keep most project settings in one place so both backend and tests can reuse them.
    node_env: str = "development"
    port: int = 8000
    mongodb_uri: str
    jwt_secret: str
    jwt_refresh_secret: str
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 60
    jwt_refresh_token_expire_days: int = 7
    max_file_size_mb: int = Field(default=10, ge=1)
    max_message_length: int = Field(default=4000, ge=1)
    max_history_messages: int = Field(default=20, ge=1)
    chat_rate_limit_per_minute: int = Field(default=20, ge=1)
    rag_min_similarity_score: float = Field(default=0.6, ge=0.0, le=1.0)
    memory_min_similarity_score: float = Field(default=0.25, ge=0.0, le=1.0)
    cors_allowed_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    client_url: AnyHttpUrl = "http://localhost:5173"

    @property
    def cors_allowed_origins_list(self) -> list[str]:
        # Support comma-separated values in .env without extra parsing code elsewhere.
        origins = [origin.strip() for origin in self.cors_allowed_origins.split(",") if origin.strip()]
        return origins or ["http://localhost:5173", "http://127.0.0.1:5173"]

    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()
