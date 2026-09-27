"""Benchmark free OpenRouter models for IP-SAKTI Sahayak (answer + translation quality).

Scores each model on:
  A. EN answer: citation coverage (inline keys ⊆ valid keys), dropped-sentence
     count after audit, and presence of the right top clause (BDA2002-6).
  B. HI translation: Hindi-first output, no reasoning leak, cite keys preserved.

Usage: python bench_models.py <API_KEY> [model1 model2 ...]
"""
from __future__ import annotations

import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from engine.composer import Composer, audit_citations, normalize_inline_citations, strip_reasoning_leak
from engine.retrieval import build_index

Q = "Do I need NBA approval to patent a new Ashwagandha tablet formulation?"
CITE_RE = re.compile(r"\[([A-Z0-9\-]+)\]")

DEV_FIRST = re.compile(r"^[\u0900-\u097F]")


def hi_start_ok(r: dict) -> str:
    return "HI" if r.get("hi_present") and DEV_FIRST.match(str(r.get("hi_starts", ""))) else "?"

DEFAULTS = [
    "inclusionai/ling-3.0-flash-sante:free",
    "google/gemini-2.0-flash-exp:free",
    "deepseek/deepseek-chat-v3-0324:free",
]


def run(model: str, key: str) -> dict:
    c = Composer(model=model, api_key=key, api_base="https://openrouter.ai/api/v1")
    if not c.available:
        return {"model": model, "error": "composer unavailable"}
    clauses, r = build_index(os.path.join(os.path.dirname(os.path.abspath(__file__)), "data"))
    hits = r.search(Q, top_k=6)
    retrieved = [cl for cl, _ in hits]
    out = {"model": model}
    try:
        raw = c.compose(Q, retrieved)
        answer, dropped = audit_citations(normalize_inline_citations(raw), retrieved)
        inline = set(CITE_RE.findall(answer))
        valid = {cl.cite_key for cl in retrieved}
        out.update(
            en_len=len(answer),
            en_dropped=dropped,
            en_cites=len(inline),
            en_bad_keys=len(inline - valid),
            en_has_top="BDA2002-6" in inline,
        )
    except Exception as e:
        out.update(en_error=str(e)[:120])
    try:
        src = (
            "You need prior NBA approval before filing any patent based on an "
            "Indian biological resource [BDA2002-6]. File Form I with the NBA [BDSUR2004-APP]."
        )
        hi = strip_reasoning_leak(c.translate_hi(src))
        out.update(
            hi_present=bool(hi),
            hi_starts=hi[:1] if hi else "",
            hi_leak=any(w in hi for w in ("Analyze", "Sentence", "**", "Step")),
            hi_cites_ok="[BDA2002-6]" in hi and "[BDSUR2004-APP]" in hi,
            hi_sample=hi[:90],
        )
    except Exception as e:
        out.update(hi_error=str(e)[:120])
    return out


if __name__ == "__main__":
    key = sys.argv[1]
    models = sys.argv[2:] or DEFAULTS
    print(f"{'model':45} {'EN':>18}  {'HI':>22}")
    for m in models:
        try:
            r = run(m, key)
        except Exception as e:
            r = {"model": m, "en_error": str(e)[:80]}
        en = (
            f"cites={r.get('en_cites','?')} drop={r.get('en_dropped','?')} "
            f"bad={r.get('en_bad_keys','?')} top={'Y' if r.get('en_has_top') else 'N'}"
            if "en_error" not in r else f"ERR {r['en_error'][:40]}"
        )
        hi = (
            f"start={hi_start_ok(r)} leak={'Y' if r.get('hi_leak') else 'N'} cites={'Y' if r.get('hi_cites_ok') else 'N'}"
            if "hi_error" not in r else f"ERR {r['hi_error'][:40]}"
        )
        print(f"{m:45} {en:>18}  {hi:>22}")
