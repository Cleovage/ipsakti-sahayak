"""IP-SAKTI Sahayak — FastAPI application.

Run:  uvicorn main:app --port 8000   (from backend/)
"""
from __future__ import annotations

import time
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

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
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_DIR = Path(__file__).resolve().parent / "data"
clauses, retriever = build_index(DATA_DIR)
composer = Composer()

MODEL_NOTE = "llm" if composer.available else "offline-extractive"


class AskRequest(BaseModel):
    question: str
    lang: str = "en"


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
def ask(req: AskRequest):
    t0 = time.time()
    hits = retriever.search(req.question, top_k=6)
    retrieved = [c for c, _ in hits]
    if composer.available and retrieved:
        mode = "llm"
        raw = composer.compose(req.question, retrieved)
    else:
        mode = "offline-extractive"
        raw = _answer_from_clauses(retrieved)
    answer_en, dropped = audit_citations(normalize_inline_citations(raw), retrieved)
    cited = extract_citations(answer_en, retrieved)
    answer_hi = None
    if req.lang == "hi" and composer.available:
        try:
            answer_hi = composer.translate_hi(answer_en)
        except Exception:
            answer_hi = None
    return {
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
        "latency_ms": int((time.time() - t0) * 1000),
    }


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
