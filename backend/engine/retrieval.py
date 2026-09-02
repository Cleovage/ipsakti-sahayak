"""IP-SAKTI Sahayak — hybrid retrieval engine.

Pure-Python BM25 over clause text + title + keywords, with jurisdiction filtering.
Handles English and Devanagari (Hindi) queries via a Unicode-aware tokenizer.
No external NLP dependencies — numpy/fastapi only.
"""
from __future__ import annotations

import json
import math
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable

# Devanagari block for Hindi support
_DEV = r"[\u0900-\u097F]+"
_LATIN = r"[a-z0-9]+"

_TOKEN_RE = re.compile(f"{_LATIN}|{_DEV}")


def tokenize(text: str) -> list[str]:
    """Lowercase latin, keep Devanagari words, strip punctuation."""
    return _TOKEN_RE.findall(text.lower())


def _norm_tag(tag: str) -> str:
    return (tag or "").strip().upper() or "IN"


@dataclass
class Clause:
    cite_key: str
    jurisdiction: str
    source: str
    clause_ref: str
    title: str
    text: str
    keywords: list[str] = field(default_factory=list)
    abridged: bool = True
    note: str = ""

    @classmethod
    def from_dict(cls, d: dict) -> "Clause":
        return cls(
            cite_key=d["cite_key"],
            jurisdiction=_norm_tag(d.get("jurisdiction", "IN")),
            source=d.get("source", ""),
            clause_ref=d.get("clause_ref", ""),
            title=d.get("title", ""),
            text=d.get("text", ""),
            keywords=list(d.get("keywords", [])),
            abridged=bool(d.get("abridged", True)),
            note=d.get("note", ""),
        )


class BM25Retriever:
    """Okapi BM25 with field boosts: text (1.0), title (2.0), keywords (3.0)."""

    def __init__(self, clauses: list[Clause], k1: float = 1.5, b: float = 0.75):
        self.clauses = clauses
        self.k1, self.b = k1, b
        self.docs = []
        for c in clauses:
            toks = tokenize(c.text)
            title_toks = tokenize(c.title) * 2
            kw_toks = tokenize(" ".join(c.keywords)) * 3
            self.docs.append(toks + title_toks + kw_toks)
        self.N = len(self.docs)
        self.avgdl = sum(len(d) for d in self.docs) / max(self.N, 1) or 1.0
        self.tf: list[dict[str, int]] = []
        for d in self.docs:
            tf: dict[str, int] = {}
            for t in d:
                tf[t] = tf.get(t, 0) + 1
            self.tf.append(tf)
        df: dict[str, int] = {}
        for tf in self.tf:
            for t in tf:
                df[t] = df.get(t, 0) + 1
        self.idf = {
            t: math.log(1 + (self.N - n + 0.5) / (n + 0.5)) for t, n in df.items()
        }

    def _score(self, query_toks: list[str], idx: int) -> float:
        tf = self.tf[idx]
        dl = len(self.docs[idx])
        s = 0.0
        for q in query_toks:
            if q not in tf:
                continue
            f = tf[q]
            idf = self.idf.get(q, 0.0)
            s += idf * (f * (self.k1 + 1)) / (f + self.k1 * (1 - self.b + self.b * dl / self.avgdl))
        return s

    def search(self, query: str, top_k: int = 6, jurisdiction: str | None = None) -> list[tuple[Clause, float]]:
        q = tokenize(query)
        if not q:
            return []
        wanted = _norm_tag(jurisdiction) if jurisdiction else None
        scored = []
        for i, c in enumerate(self.clauses):
            if wanted and c.jurisdiction != wanted:
                continue
            s = self._score(q, i)
            if s > 0:
                scored.append((c, s))
        scored.sort(key=lambda x: -x[1])
        return scored[:top_k]


def load_clauses(paths: Iterable[Path]) -> list[Clause]:
    clauses: list[Clause] = []
    for p in paths:
        p = Path(p)
        if not p.exists():
            continue
        for line in p.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line:
                continue
            clauses.append(Clause.from_dict(json.loads(line)))
    return clauses


def build_index(data_dir: str | Path) -> tuple[list[Clause], BM25Retriever]:
    d = Path(data_dir)
    files = sorted(d.glob("clauses_*.jsonl"))
    clauses = load_clauses(files)
    if not clauses:
        raise FileNotFoundError(f"No clause JSONL files found in {data_dir}")
    return clauses, BM25Retriever(clauses)
