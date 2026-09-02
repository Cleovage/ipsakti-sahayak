"""Gold-set retrieval eval — recall@6 gate over expert-annotated cases.

Each line of data/goldset.jsonl: {"question", "lang", "expected_keys"}.
A case passes if at least one expected clause appears in the top-6 hits
(or, for empty expected_keys, that retrieval correctly refuses).
Overall recall must stay >= 0.75 — the SIH demo bar.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import pytest  # noqa: E402

from engine.retrieval import build_index  # noqa: E402

DATA = Path(__file__).resolve().parent / "data"


def _load_gold():
    cases = []
    with open(DATA / "goldset.jsonl", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                cases.append(json.loads(line))
    return cases


GOLD = _load_gold()
clauses, retriever = build_index(DATA)


def _hits(question: str):
    return [c.cite_key for c, _ in retriever.search(question, top_k=6)]


@pytest.mark.parametrize("case", GOLD, ids=lambda c: c["question"][:40])
def test_gold_case(case):
    hits = _hits(case["question"])
    expected = case["expected_keys"]
    if not expected:
        assert not hits, f"off-topic query returned {hits}"
    else:
        overlap = set(expected) & set(hits)
        assert overlap, f"none of {expected} in top-6 (got {hits})"


def test_recall_gate():
    passed = 0
    rows = []
    for case in GOLD:
        hits = _hits(case["question"])
        expected = case["expected_keys"]
        ok = (not hits) if not expected else bool(set(expected) & set(hits))
        passed += ok
        rows.append((ok, case["lang"], case["question"][:44], hits[:3]))
    recall = passed / len(GOLD)
    print(f"\n{'PASS' if recall >= 0.75 else 'FAIL'} recall@6 = {passed}/{len(GOLD)} = {recall:.2f}")
    for ok, lang, q, top in rows:
        print(f"  {'✓' if ok else '✗'} [{lang}] {q:<46} top={top}")
    assert recall >= 0.75, f"recall {recall:.2f} below 0.75 gate"
