"""IP-SAKTI Sahayak — answer composer (LLM via Groq) + citation auditor + Hindi translation.

The composer prompt forces the LLM to answer ONLY from the retrieved clauses,
using inline cite keys. The deterministic citation auditor then:
  1. verifies every sentence carries at least one [KEY] citation;
  2. drops (and counts) any sentence with no citation or an unknown key;
  3. refuses cleanly when retrieval is empty.
"""
from __future__ import annotations

import os
import re
import time
from typing import Optional

from .retrieval import Clause

try:
    from groq import Groq
except ImportError:
    Groq = None  # optional dependency; offline mode works without it

CITE_RE = re.compile(r"\[([A-Z0-9\-]+)\]")
_RAW_SENT_SPLIT = re.compile(r"(?<=[.!?।])\s+")

# Abbreviations whose trailing period must NOT end a sentence.
_ABBREV_RE = re.compile(
    r"\b((?:Sec|Secs|Art|Arts|Sch|Rule|Rules|Cl|No|vs|Mr|Mrs|Dr|St|etc|Fig|Para|Ch|Pt|Rs|e\.g|i\.e)\.)"
)


def split_sentences(text: str) -> list[str]:
    """Sentence-split that ignores abbreviation periods (Sec., Art., e.g. …)."""
    protected = _ABBREV_RE.sub(lambda m: m.group(1)[:-1] + "\u00a7", text)
    parts = [p for p in _RAW_SENT_SPLIT.split(protected) if p.strip()]
    return [p.replace("\u00a7", ".") for p in parts]

SYSTEM_PROMPT = """You are IP-SAKTI Sahayak, an assistant for Ayurveda intellectual-property and regulatory guidance in India.

STRICT RULES:
1. Answer ONLY from the CONTEXT clauses provided. If the context does not cover the question, reply exactly: "I cannot answer this from the available provisions. Please consult the Ministry of Ayush or a legal professional."
2. Every factual sentence MUST end with one or more citation keys in the exact bracket format given, e.g. [BDA2002-6] or [PA1970-3P][PA1970-3D].
3. Keep the national (IN) and international (INT) layers distinct: mention which regime each point belongs to.
4. Structure: a one-line direct answer, then numbered points, then a "Next steps" line.
5. Never claim to give legal advice. End with: "This is general guidance from demo provisions, not legal advice."
6. Maximum 180 words."""

TRANSLATE_PROMPT = """You are a precise legal translator. Translate the English answer into natural Hindi (Devanagari).
Keep citation keys EXACTLY as they are, e.g. [BDA2002-6] must appear unchanged in the Hindi text.
Do not add or remove facts. Output only the translation."""


class Composer:
    def __init__(self, model: str = "llama-3.1-8b-instant", api_key: Optional[str] = None):
        self.model = model
        self.api_key = api_key or os.environ.get("GROQ_API_KEY")
        self.client = None
        if self.api_key and Groq is not None:
            try:
                self.client = Groq(api_key=self.api_key)
            except Exception:
                self.client = None

    @property
    def available(self) -> bool:
        return self.client is not None

    def _chat(self, system: str, user: str, max_tokens: int = 700, temperature: float = 0.15) -> str:
        resp = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            max_tokens=max_tokens,
            temperature=temperature,
        )
        return resp.choices[0].message.content.strip()

    def compose(self, question: str, retrieved: list[Clause]) -> str:
        if not self.available:
            raise RuntimeError("LLM not configured (no GROQ_API_KEY)")
        if not retrieved:
            return (
                "I cannot answer this from the available provisions. "
                "Please consult the Ministry of Ayush or a legal professional."
            )
        ctx = "\n\n".join(
            f"[{c.cite_key}] ({c.jurisdiction}) {c.source} {c.clause_ref} — {c.title}\n{c.text}"
            for c in retrieved
        )
        user = f"CONTEXT CLAUSES:\n{ctx}\n\nQUESTION: {question}\n\nAnswer per the strict rules."
        return self._chat(SYSTEM_PROMPT, user)

    def translate_hi(self, text: str) -> str:
        if not self.available:
            raise RuntimeError("LLM not configured")
        return self._chat(TRANSLATE_PROMPT, text, max_tokens=900, temperature=0.1)


BOILERPLATE_KEEP = ("not legal advice", "general guidance")
_FORMAT_ONLY = re.compile(r"[\d\s\.\-\–—:,\(\)]*")


def audit_citations(answer: str, retrieved: list[Clause]) -> tuple[str, int]:
    """Drop sentences without valid citations; return (clean_answer, dropped_count).

    Tolerant to two common citation placements:
      * "Claim text. [KEY] Next claim." — the orphaned key is grafted back onto
        the preceding (uncited) sentence instead of dropping that claim.
      * list/formatting fragments ("1.", "- ") are ignored, not counted as
        dropped claims.
    Non-factual boilerplate (the not-legal-advice disclaimer) is kept without a
    citation — it asserts nothing about the law.
    """
    valid = {c.cite_key for c in retrieved}
    sents = [s.strip() for s in split_sentences(answer) if s.strip()]
    out: list[str] = []
    dropped = 0
    for s in sents:
        if not s or _FORMAT_ONLY.fullmatch(s):
            continue  # numbering/bullet artifact
        if any(b in s.lower() for b in BOILERPLATE_KEEP):
            out.append(s)  # disclaimer / scope sentence
            continue
        keys = CITE_RE.findall(s)
        ok_keys = [k for k in keys if k in valid]
        if ok_keys and len(ok_keys) == len(keys):
            out.append(s)  # every key in this sentence maps to a retrieved clause
        elif ok_keys and not CITE_RE.sub("", s).strip():
            # citation-only fragment: graft onto previous sentence if it lacks keys
            if out and not CITE_RE.findall(out[-1]):
                out[-1] = f"{out[-1]} {' '.join(f'[{k}]' for k in ok_keys)}".strip()
                if out[-1].endswith(f"[{ok_keys[-1]}]"):
                    out[-1] += "."
            # else: orphan citation with no claim — drop silently
        else:
            dropped += 1  # zero valid citations, or an unknown/foreign key
    return " ".join(out), dropped


def normalize_inline_citations(answer: str) -> str:
    """Move misplaced bracketed keys out of mid-sentence positions.

    Turns "under Sec [BDSUR2004-APP]. 6 files Form I" into
    "under Sec 6 files Form I [BDSUR2004-APP]." — clause snippets sometimes
    carry a key right before a non-terminal fragment.
    """
    answer = re.sub(
        r"\[([A-Z0-9-]+)\]\s*\.\s*(?=[a-z0-9(])",
        lambda m: f" [{m.group(1)}] ",
        answer,
    )
    answer = re.sub(r"  +", " ", answer)
    return answer


def extract_citations(answer: str, retrieved: list[Clause]) -> list[Clause]:
    """Ordered unique clauses actually cited in the answer."""
    cited_keys: list[str] = []
    for m in CITE_RE.finditer(answer):
        k = m.group(1)
        if k not in cited_keys:
            cited_keys.append(k)
    by_key = {c.cite_key: c for c in retrieved}
    return [by_key[k] for k in cited_keys if k in by_key]
