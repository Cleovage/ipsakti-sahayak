"""Tests for IP-SAKTI Sahayak backend — retrieval, auditor, offline /ask, /health."""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from engine.composer import audit_citations, extract_citations  # noqa: E402
from engine.retrieval import build_index, tokenize  # noqa: E402

import pytest  # noqa: E402

DATA = Path(__file__).resolve().parent / "data"


def test_corpus_loads():
    clauses, _ = build_index(DATA)
    assert len(clauses) >= 50, f"expected >=50 clauses, got {len(clauses)}"
    assert all(c.jurisdiction in ("IN", "INT") for c in clauses)


def test_tokenizer_devanagari():
    toks = tokenize("अश्वगंधा patent के लिए")
    assert any("\u0935" in t or "patent" in t for t in toks)
    assert "patent" in toks


def test_retrieval_nba_question():
    clauses, r = build_index(DATA)
    hits = r.search("Do I need NBA approval to patent an Ashwagandha formulation?", top_k=5)
    assert hits, "no hits"
    keys = {c.cite_key for c, _ in hits}
    assert "BDA2002-6" in keys, f"BDA2002-6 missing from top hits: {keys}"


def test_retrieval_traditional_knowledge():
    clauses, r = build_index(DATA)
    hits = r.search("Can I patent a classical Ayurvedic formulation as such?", top_k=5)
    keys = {c.cite_key for c, _ in hits}
    assert "PA1970-3P" in keys or "PA1970-3D" in keys, f"TK clause missing: {keys}"


def test_retrieval_international():
    clauses, r = build_index(DATA)
    hits = r.search("What do I need to disclose when filing abroad via PCT?", top_k=5)
    keys = {c.cite_key for c, _ in hits}
    assert any(k.startswith("WGRATK") or k.startswith("PCT") or k.startswith("NAGROYA") for k in keys), keys


def test_jurisdiction_filter():
    clauses, r = build_index(DATA)
    hits = r.search("patent invention", top_k=10, jurisdiction="INT")
    assert hits and all(c.jurisdiction == "INT" for c, _ in hits)


def test_audit_drops_uncited_sentences():
    retrieved = [type("C", (), {"cite_key": "X1"})()]
    answer = "You need NBA approval before filing. [X1] Elephants fly at noon. Also unknown one [ZZZ9]."
    clean, dropped = audit_citations(answer, retrieved)
    assert dropped == 2, f"dropped={dropped}"
    assert "[X1]" in clean
    assert "Elephants" in clean  # sentence carrying a valid key is kept
    assert "ZZZ9" not in clean  # unknown-key sentence is dropped
    assert "You need NBA approval before filing" not in clean  # uncited sentence dropped


def test_extract_citations_ordered():
    class C:
        def __init__(self, k):
            self.cite_key = k

    retrieved = [C("B"), C("A"), C("C")]
    cited = extract_citations("[B] something [A] else [B] again", retrieved)
    assert [c.cite_key for c in cited] == ["B", "A"]


def test_api_ask_offline():
    from fastapi.testclient import TestClient

    import main

    client = TestClient(main.app)
    r = client.post("/ask", json={"question": "Do I need NBA approval for an Ashwagandha patent?", "lang": "en"})
    assert r.status_code == 200
    body = r.json()
    assert body["mode"] in ("llm", "offline-extractive")
    assert body["answer_en"], "empty answer"
    assert body["citations"], "no citations"
    # every citation key in answer must exist in citations list
    keys = {c["cite_key"] for c in body["citations"]}
    import re

    inline = set(re.findall(r"\[([A-Z0-9\-]+)\]", body["answer_en"]))
    assert inline <= keys, f"inline {inline} not subset of {keys}"
    if body["mode"] == "offline-extractive":
        assert body["dropped_sentences"] == 0


def test_api_health():
    from fastapi.testclient import TestClient

    import main

    client = TestClient(main.app)
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    assert body["clauses"] >= 50
    assert body["index_ready"] is True


def test_api_refuses_out_of_corpus():
    from fastapi.testclient import TestClient

    import main

    client = TestClient(main.app)
    r = client.post("/ask", json={"question": "How do I bake a chocolate cake?", "lang": "en"})
    assert r.status_code == 200
    body = r.json()
    # either the auditor emptied it (no valid hits) or it refused properly
    if not body["citations"]:
        assert "cannot answer" in body["answer_en"].lower() or body["answer_en"] == ""


def test_api_hindi_query():
    from fastapi.testclient import TestClient

    import main

    client = TestClient(main.app)
    r = client.post("/ask", json={"question": "क्या मुझे अश्वगंधा पेटेंट के लिए NBA की स्वीकृति चाहिए?", "lang": "hi"})
    assert r.status_code == 200
    body = r.json()
    assert body["citations"], "no citations for Hindi query"


def test_answer_cache_hits_on_repeat_ask():
    from fastapi.testclient import TestClient

    import main

    client = TestClient(main.app)
    q = {"question": "Cache test: trademark for my Ayurvedic brand name?", "lang": "en"}
    r1 = client.post("/ask", json=q).json()
    r2 = client.post("/ask", json=q).json()
    assert r1["cached"] is False
    assert r2["cached"] is True
    assert r2["answer_en"] == r1["answer_en"]
    assert r2["latency_ms"] <= r1["latency_ms"]


def test_strip_reasoning_leak():
    from engine.composer import strip_reasoning_leak

    leaked = (
        "1. **Analyze the Source Text:**\n"
        "   * Sentence 1: quote of English [BDA2002-6]\n"
        "Final answer: आपको [BDA2002-6] दायर करने से पहले NBA की स्वीकृति चाहिए।"
    )
    clean = strip_reasoning_leak(leaked)
    assert clean.startswith("आपको")
    assert "[BDA2002-6]" in clean
    assert "Analyze" not in clean
    # clean input passes through untouched
    plain = "आपको [BDA2002-6] दायर करने से पहले NBA की स्वीकृति चाहिए।"
    assert strip_reasoning_leak(plain) == plain
    # leading list scaffolding removed
    assert strip_reasoning_leak("- आपको स्वीकृति चाहिए।").startswith("आपको")


@pytest.fixture()
def api():
    """Fresh app + rate-limit bucket per test (tests are rate-limit-isolated)."""
    import main

    main._rate_buckets.clear()
    from fastapi.testclient import TestClient

    tc = TestClient(main.app)
    yield tc
    main._rate_buckets.clear()


def test_rate_limit_blocks_burst(api):
    codes = []
    q = {"question": "Rate limit burst test trademark?", "lang": "en"}
    for _ in range(30):
        r = api.post("/ask", json=q)
        codes.append(r.status_code)
    assert 429 in codes, f"no 429 after 30 rapid asks: {sorted(set(codes))}"
    assert codes[0] == 200


def test_history_accepted_in_ask(api):
    r = api.post("/ask", json={
        "question": "And for exporting it to the USA?",
        "lang": "en",
        "history": [
            {"role": "user", "text": "How do I protect my Ashwagandha tablet?"},
            {"role": "assistant", "text": "You need NBA approval before filing [BDA2002-6]."},
        ],
    })
    assert r.status_code == 200
    body = r.json()
    assert body["citations"], "history-bearing query should still cite"


def test_sse_stream_offline_emits_final(api):
    with api.stream("POST", "/ask/stream", json={
        "question": "Trademark for my Ayurvedic brand?",
        "lang": "en",
    }) as r:
        assert r.status_code == 200
        events = []
        for line in r.iter_lines():
            if line.startswith("data:"):
                events.append(json.loads(line[5:].strip()))
    kinds = [e["t"] for e in events]
    assert "final" in kinds, f"no final event in {kinds}"
    final = next(e for e in events if e["t"] == "final")
    assert final["citations"], "final event missing citations"


def test_settings_env_overrides():
    import os

    from config import Settings, _split_origins

    s = Settings()
    assert "http://localhost:3000" in s.cors_origins
    assert s.llm_model == "inclusionai/ling-3.0-flash-fin:free"
    assert s.llm_api_base == "https://openrouter.ai/api/v1"
    assert s.max_clauses_returned == 6
    # origins parser handles empty/dirty input
    assert _split_origins(" a.com , b.com ,") == ["a.com", "b.com"]
    os.environ["MAX_CLAUSES_RETURNED"] = "3"
    assert Settings().max_clauses_returned == 3
    del os.environ["MAX_CLAUSES_RETURNED"]
