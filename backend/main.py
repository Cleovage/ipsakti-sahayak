"""IP-SAKTI Sahayak — FastAPI application.

Run:  uvicorn main:app --port 8000   (from backend/)
"""
from __future__ import annotations

import logging
import json
import time
import uuid
from collections import OrderedDict
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel

from config import settings
from engine.composer import (
    Composer,
    audit_citations,
    extract_citations,
    normalize_inline_citations,
    split_sentences,
)
from engine.retrieval import Clause, build_index

app = FastAPI(title="IP-SAKTI Sahayak", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Structured logging: grep-able request ids, startup banner with real state.
logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s %(levelname)s %(message)s",
    datefmt="%Y-%m-%dT%H:%M:%S",
)
log = logging.getLogger("ipsakti")

DATA_DIR = Path(__file__).resolve().parent / "data"
clauses, retriever = build_index(DATA_DIR)
composer = Composer(
    model=settings.llm_model,
    api_key=settings.llm_api_key,
    api_base=settings.llm_api_base,
)

MODEL_NOTE = "llm" if composer.available else "offline-extractive"
log.info(
    "startup clauses=%d mode=%s model=%s cors=%s",
    len(clauses), MODEL_NOTE,
    composer.model if composer.available else "-",
    ",".join(settings.cors_origins),
)

# Tiny LRU for repeat identical asks — bounded at 128 entries, zero deps.
_ANSWER_CACHE: "OrderedDict[tuple[str, str], dict]" = OrderedDict()
_CACHE_MAX = 128


def _cache_get(key: tuple[str, str]) -> dict | None:
    if key in _ANSWER_CACHE:
        _ANSWER_CACHE.move_to_end(key)
        return _ANSWER_CACHE[key]
    return None


def _cache_put(key: tuple[str, str], value: dict) -> None:
    _ANSWER_CACHE[key] = value
    _ANSWER_CACHE.move_to_end(key)
    if len(_ANSWER_CACHE) > _CACHE_MAX:
        _ANSWER_CACHE.popitem(last=False)


# ---- Rate limiting: per-IP token bucket, zero deps ----
_RATE_CAPACITY = 20          # burst
_RATE_REFILL_PER_SEC = 0.2   # sustained (12/min)
_rate_buckets: dict[str, tuple[float, float]] = {}


def _rate_allow(ip: str) -> bool:
    now = time.monotonic()
    tokens, last = _rate_buckets.get(ip, (float(_RATE_CAPACITY), now))
    tokens = min(_RATE_CAPACITY, tokens + (now - last) * _RATE_REFILL_PER_SEC)
    ok = tokens >= 1.0
    if ok:
        tokens -= 1.0
    _rate_buckets[ip] = (tokens, now)
    if len(_rate_buckets) > 10_000:
        _rate_buckets.clear()  # crude memory guard for demo scale
    return ok


def _compose_with_retry(question: str, retrieved: list[Clause], history: list[dict] | None):
    """Compose, then retry ONCE with a stricter prompt if the auditor
    dropped more than 2 sentences (uncited/invalid claims)."""
    raw = composer.compose(question, retrieved, history=history)
    answer, dropped = audit_citations(normalize_inline_citations(raw), retrieved)
    if dropped > 2:
        log.info("retrying compose: dropped=%d", dropped)
        raw2 = composer.compose(question, retrieved, history=history, strictness=dropped)
        answer2, dropped2 = audit_citations(normalize_inline_citations(raw2), retrieved)
        if dropped2 < dropped:
            return answer2, dropped2
    return answer, dropped


class AskRequest(BaseModel):
    question: str
    lang: str = "en"
    history: list[dict] | None = None  # [{role: "user"|"assistant", text: str}]


class TranslateRequest(BaseModel):
    text: str
    target: str = "hi"


def _answer_from_clauses(retrieved: list[Clause]) -> str:
    """Deterministic extractive fallback when no LLM key is configured.

    Emits plain sentences, each ending with its cite key BEFORE the final
    period ("... approval [BDA2002-6]."), so every sentence survives the
    citation auditor and both modes behave identically.
    """
    if not retrieved:
        return (
            "I cannot answer this from the available provisions. "
            "Please consult the Ministry of Ayush or a legal professional."
        )
    out: list[str] = []
    for c in retrieved[:4]:
        sents = [s.strip() for s in split_sentences(c.text) if s.strip()]
        for s in sents[:2]:
            core = s.rstrip(".!?।")
            out.append(f"{core} [{c.cite_key}].")
    out.append("This is general guidance from demo provisions, not legal advice.")
    return " ".join(out)


@app.post("/ask")
def ask(req: AskRequest, request: Request):
    if not _rate_allow(request.client.host if request.client else "anon"):
        return JSONResponse({"error": "rate limit exceeded — slow down"}, status_code=429)
    t0 = time.time()
    rid = uuid.uuid4().hex[:12]
    key = (req.question.strip(), req.lang)
    cached = _cache_get(key)
    if cached is not None:
        body = dict(cached)
        body["cached"] = True
        body["latency_ms"] = int((time.time() - t0) * 1000)
        log.info("ask rid=%s lang=%s mode=%s cached=true latency_ms=%d",
                 rid, req.lang, body["mode"], body["latency_ms"])
        return body

    hits = retriever.search(req.question, top_k=settings.max_clauses_returned)
    retrieved = [c for c, _ in hits]
    if composer.available and retrieved:
        mode = "llm"
        answer_en, dropped = _compose_with_retry(req.question, retrieved, req.history)
    else:
        mode = "offline-extractive"
        raw = _answer_from_clauses(retrieved)
        answer_en, dropped = audit_citations(normalize_inline_citations(raw), retrieved)
    cited = extract_citations(answer_en, retrieved)
    answer_hi = None
    if req.lang == "hi" and composer.available:
        try:
            answer_hi = composer.translate_hi(answer_en)
        except Exception as exc:  # noqa: BLE001
            log.warning("translate failed rid=%s error=%s", rid, exc)
            answer_hi = None
    body = {
        "question": req.question,
        "lang": req.lang,
        "mode": mode,
        "answer_en": answer_en,
        "answer_hi": answer_hi,
        "citations": [
            {
                "cite_key": c.cite_key,
                "jurisdiction": c.jurisdiction,
                "source": c.source,
                "clause_ref": c.clause_ref,
                "title": c.title,
                "text": c.text,
                "note": c.note,
            }
            for c in cited
        ],
        "dropped_sentences": dropped,
        "cached": False,
        "latency_ms": int((time.time() - t0) * 1000),
    }
    _cache_put(key, body)
    log.info("ask rid=%s lang=%s mode=%s retrieved=%d dropped=%d latency_ms=%d",
             rid, req.lang, mode, len(retrieved), dropped, body["latency_ms"])
    return body


@app.post("/ask/stream")
def ask_stream(req: AskRequest, request: Request):
    """SSE variant: raw deltas as they arrive, then the audited final event.

    Event protocol:
      data: {"t": "delta", "v": "<text chunk>"}      — live preview text
      data: {"t": "final", ...AskResponse}           — audited answer of record
      data: {"t": "refused"}                         — no citations found
    """
    if not _rate_allow(request.client.host if request.client else "anon"):
        return JSONResponse({"error": "rate limit exceeded — slow down"}, status_code=429)

    def gen():
        t0 = time.time()
        hits = retriever.search(req.question, top_k=settings.max_clauses_returned)
        retrieved = [c for c, _ in hits]
        if composer.available and retrieved:
            mode = "llm"
            buf: list[str] = []
            try:
                for delta in composer.compose_stream(req.question, retrieved, req.history):
                    buf.append(delta)
                    yield f'data: {json.dumps({"t": "delta", "v": delta})}\n\n'
            except Exception as exc:
                log.warning("stream failed, falling back: %s", exc)
                buf = [composer.compose(req.question, retrieved, history=req.history)]
                yield f'data: {json.dumps({"t": "delta", "v": buf[0]})}\n\n'
            raw = "".join(buf)
        else:
            mode = "offline-extractive"
            raw = _answer_from_clauses(retrieved)
            yield f'data: {json.dumps({"t": "delta", "v": raw})}\n\n'
        answer_en, dropped = audit_citations(normalize_inline_citations(raw), retrieved)
        cited = extract_citations(answer_en, retrieved)
        answer_hi = None
        if req.lang == "hi" and composer.available:
            try:
                answer_hi = composer.translate_hi(answer_en)
            except Exception as exc:
                log.warning("translate failed error=%s", exc)
        if not cited:
            yield f'data: {json.dumps({"t": "refused"})}\n\n'
            return
        final = {
            "question": req.question,
            "lang": req.lang,
            "mode": mode,
            "answer_en": answer_en,
            "answer_hi": answer_hi,
            "citations": [
                {
                    "cite_key": c.cite_key, "jurisdiction": c.jurisdiction,
                    "source": c.source, "clause_ref": c.clause_ref,
                    "title": c.title, "text": c.text, "note": c.note,
                }
                for c in cited
            ],
            "dropped_sentences": dropped,
            "cached": False,
            "latency_ms": int((time.time() - t0) * 1000),
        }
        _cache_put((req.question.strip(), req.lang), final)
        yield f'data: {json.dumps({"t": "final", **final})}\n\n'

    return StreamingResponse(gen(), media_type="text/event-stream")


@app.post("/translate")
def translate(req: TranslateRequest):
    if not composer.available:
        return {"text": None, "error": "LLM not configured"}
    try:
        return {"text": composer.translate_hi(req.text)}
    except Exception as e:
        return {"text": None, "error": str(e)}


@app.get("/health")
def health():
    return {
        "status": "ok",
        "clauses": len(clauses),
        "index_ready": True,
        "llm": composer.available,
        "mode": MODEL_NOTE,
        "model": composer.model if composer.available else None,
    }


@app.get("/corpus")
def corpus():
    return {
        "count": len(clauses),
        "sources": sorted({c.source for c in clauses}),
    }
