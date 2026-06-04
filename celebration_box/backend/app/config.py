import os
from pathlib import Path
from pydantic_settings import BaseSettings

# Always resolve paths from the backend folder (works no matter where uvicorn is launched)
BACKEND_ROOT = Path(__file__).resolve().parent.parent


def _default_database_url() -> str:
    db_path = (BACKEND_ROOT / "celebration_box.db").as_posix()
    return f"sqlite:///{db_path}"


class Settings(BaseSettings):
    SECRET_KEY: str = os.getenv("SECRET_KEY", "celebration_box_super_secret_key_1234567890")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    DATABASE_URL: str = os.getenv("DATABASE_URL", _default_database_url())
    STATIC_DIR: str = os.getenv("STATIC_DIR", str(BACKEND_ROOT / "static"))
    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR", str(BACKEND_ROOT / "static" / "uploads"))

    class Config:
        env_file = str(BACKEND_ROOT / ".env")

settings = Settings()
