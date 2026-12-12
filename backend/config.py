"""Environment configuration loader for the Flask backend."""

from dataclasses import dataclass
import os
from dotenv import load_dotenv

load_dotenv()


class ConfigError(Exception):
    """Raised when required server configuration is missing or invalid."""


@dataclass(frozen=True)
class Settings:
    """Validated runtime settings loaded from environment variables."""

    llm_api_key: str
    llm_base_url: str | None
    llm_model: str
    frontend_origin: str


def get_frontend_origin() -> str:
    """Return the allowed CORS origin for the frontend."""
    return os.getenv("FRONTEND_ORIGIN", "http://localhost:3000").strip() or "http://localhost:3000"


def get_settings() -> Settings:
    """Load and validate environment variables needed for LLM calls.

    Raises:
        ConfigError: If LLM_API_KEY is missing or still set to the placeholder.
    """
    api_key = os.getenv("LLM_API_KEY", "").strip()
    if not api_key or api_key == "your_api_key_here":
        raise ConfigError(
            "LLM_API_KEY is not configured. Copy backend/.env.example to backend/.env and set your API key."
        )

    base_url = os.getenv("LLM_BASE_URL", "").strip() or None
    model = os.getenv("LLM_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini"

    return Settings(
        llm_api_key=api_key,
        llm_base_url=base_url,
        llm_model=model,
        frontend_origin=get_frontend_origin(),
    )
