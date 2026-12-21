"""Settings, read from environment variables or backend/.env (see .env.example)."""

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=BACKEND_DIR / ".env", env_file_encoding="utf-8", extra="ignore")

    environment: Literal["development", "production"] = "development"

    # --- Hostinger MySQL -------------------------------------------------
    db_host: str
    db_port: int = 3306
    db_name: str
    db_user: str
    db_password: str

    # --- Admin session ---------------------------------------------------
    jwt_secret: str = Field(min_length=32)
    session_hours: int = 12
    # True in production (HTTPS). False only for http://localhost.
    cookie_secure: bool = False

    # --- Website (Next.js) -----------------------------------------------
    # Public URL of the site: used for the cache refresh call and in emails.
    site_url: str = "http://localhost:3000"
    # Same value as REVALIDATE_SECRET in the Next.js .env.local.
    revalidate_secret: str = ""
    # Extra origins allowed to call the API directly from a browser,
    # comma separated. Not needed when the site proxies /api (default).
    cors_origins: str = ""

    # --- Photos ----------------------------------------------------------
    storage: Literal["local", "cloudinary"] = "local"
    upload_dir: Path = BACKEND_DIR / "uploads"
    max_upload_mb: int = 10
    cloudinary_cloud_name: str = ""
    cloudinary_api_key: str = ""
    cloudinary_api_secret: str = ""
    cloudinary_folder: str = "agadirtourshub"

    # --- Email (Hostinger SMTP) -------------------------------------------
    smtp_host: str = ""
    smtp_port: int = 465
    smtp_user: str = ""
    smtp_password: str = ""
    mail_from: str = ""
    # Where "new booking / new message" alerts go.
    admin_notify_email: str = ""

    timezone: str = "Africa/Casablanca"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.cors_origins.split(",") if o.strip()]

    @field_validator("site_url")
    @classmethod
    def _strip_slash(cls, v: str) -> str:
        return v.rstrip("/")

    @property
    def smtp_enabled(self) -> bool:
        return bool(self.smtp_host and self.smtp_user and self.smtp_password and self.mail_from)


@lru_cache
def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]
