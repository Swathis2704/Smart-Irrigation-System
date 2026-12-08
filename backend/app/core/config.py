from functools import lru_cache
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables or .env."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "AgriFlow Smart Irrigation API"
    APP_ENV: str = "development"
    DEBUG: bool = False

    DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@localhost:5432/smart_irrigation"

    JWT_SECRET_KEY: str = "dev-only-override-in-env-before-production-deploy"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    SEED_DEMO_DATA: bool = False

    @field_validator("JWT_SECRET_KEY")
    @classmethod
    def validate_secret_in_prod(cls, value: str, info) -> str:
        env = info.data.get("APP_ENV", "development")
        if env == "production" and (
            not value or "CHANGE_ME" in value or "dev-only" in value or len(value) < 32
        ):
            raise ValueError("Production requires a strong JWT_SECRET_KEY (>= 32 chars) via env.")
        return value

    def cors_origin_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
