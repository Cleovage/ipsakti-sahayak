"""Runtime configuration for IP-SAKTI Sahayak — env-driven, zero new deps."""
from __future__ import annotations

import os
from dataclasses import dataclass, field


def _split_origins(raw: str) -> list[str]:
    return [o.strip() for o in raw.split(",") if o.strip()]


@dataclass
class Settings:
    groq_api_key: str = field(default_factory=lambda: os.environ.get("GROQ_API_KEY", ""))
    groq_model: str = field(default_factory=lambda: os.environ.get("GROQ_MODEL", "llama-3.1-8b-instant"))
    cors_origins: list[str] = field(default_factory=lambda: _split_origins(
        os.environ.get("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
    ))
    max_clauses_returned: int = field(default_factory=lambda: int(os.environ.get("MAX_CLAUSES_RETURNED", "6")))
    log_level: str = field(default_factory=lambda: os.environ.get("LOG_LEVEL", "INFO"))


settings = Settings()
