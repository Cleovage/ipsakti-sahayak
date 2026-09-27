"""Runtime configuration for IP-SAKTI Sahayak — env-driven, zero new deps."""
from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

# Load local .env file if present (zero new deps)
_env_file = Path(__file__).resolve().parent / ".env"
if _env_file.exists():
    for _line in _env_file.read_text(encoding="utf-8").splitlines():
        _line = _line.strip()
        if _line and not _line.startswith("#") and "=" in _line:
            _k, _v = _line.split("=", 1)
            os.environ.setdefault(_k.strip(), _v.strip())


def _split_origins(raw: str) -> list[str]:
    return [o.strip() for o in raw.split(",") if o.strip()]


@dataclass
class Settings:
    # LLM — any OpenAI-compatible provider (OpenRouter, Groq, Together, …)
    llm_api_key: str = field(default_factory=lambda: os.environ.get(
        "LLM_API_KEY", os.environ.get("GROQ_API_KEY", "")
    ))
    llm_model: str = field(default_factory=lambda: os.environ.get(
        "LLM_MODEL", "inclusionai/ling-3.0-flash-sante:free"
    ))
    llm_api_base: str = field(default_factory=lambda: os.environ.get(
        "LLM_API_BASE", "https://openrouter.ai/api/v1"
    ))
    cors_origins: list[str] = field(default_factory=lambda: _split_origins(
        os.environ.get("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
    ))
    max_clauses_returned: int = field(default_factory=lambda: int(os.environ.get("MAX_CLAUSES_RETURNED", "6")))
    log_level: str = field(default_factory=lambda: os.environ.get("LOG_LEVEL", "INFO"))


settings = Settings()
