"""IP-SAKTI Sahayak — answer composer (LLM via any OpenAI-compatible API) + citation auditor + Hindi translation.

The composer prompt forces the LLM to answer ONLY from the retrieved clauses,
using inline cite keys. The deterministic citation auditor then:
  1. verifies every sentence carries at least one [KEY] citation;
  2. drops (and counts) any sentence with no citation or an unknown key;
  3. refuses cleanly when retrieval is empty.

LLM provider is fully configurable via env vars (Groq, nara router, OpenAI,
Together, any /v1/chat/completions endpoint):
  LLM_API_BASE   e.g. https://router.bynara.id/v1
  LLM_MODEL      e.g. mimo-v2.5-free
  LLM_API_KEY    the provider key
Legacy GROQ_API_KEY is still honored (base defaults to Groq) for compatibility.
"""
from __future__ import annotations

import json
import os
import re
from typing import Iterator, Optional

import httpx

from .retrieval import Clause

CITE_RE = re.compile(r"\[([A-Z0-9\-]+)\]")
_RAW_SENT_SPLIT = re.compile(r"(?<=[.!?।])\s+")

# Abbreviations whose trailing period must NOT end a sentence.
_ABBREV_RE = re.compile(
    r"\b((?:Sec|Secs|Art|Arts|Sch|Rule|Rules|Cl|No|vs|Mr|Mrs|Dr|St|etc|Fig|Para|Ch|Pt|Rs|e\.g|i\.e)\.)"
)


def split_sentences(text: str) -> list[str]:
    """Sentence-split that ignores abbreviation periods (Sec., Art., e.g. ...)."""
    protected = _ABBREV_RE.sub(lambda m: m.group(1)[:-1] + "\u00a7", text)
    parts = [p for p in _RAW_SENT_SPLIT.split(protected) if p.strip()]
    return [p.replace("\u00a7", ".") for p in parts]


SYSTEM_PROMPT = """You are IP-SAKTI Sahayak, an assistant for Ayurveda intellectual-property and regulatory guidance in India.

CRITICAL: Output ONLY the final guidance text. Do NOT show your analysis, thoughts, drafts, or reasoning. No preamble.

STRICT RULES:
1. Answer ONLY from the CONTEXT clauses provided. If the context does not cover the question, reply exactly: "I cannot answer this from the available provisions. Please consult the Ministry of Ayush or a legal professional."
2. Every factual sentence MUST end with one or more citation keys in the exact bracket format given, e.g. [BDA2002-6] or [PA1970-3P][PA1970-3D].
3. Keep the national (IN) and international (INT) layers distinct: mention which regime each point belongs to.
4. Structure: start with a ONE-LINE DIRECT ANSWER to the question (Yes/No or the decisive conclusion), then numbered supporting points, then a line beginning exactly "Next steps:" with 2-4 concrete actions.
5. Never claim to give legal advice. End with: "This is general guidance from demo provisions, not legal advice."
6. Maximum 180 words."""

TRANSLATE_PROMPT = """Translate the English legal-guidance text into natural Hindi (Devanagari).

HARD RULES — violations make the output useless:
- Output ONLY the Hindi translation as your final answer.
- Do NOT show your analysis, reasoning, steps, or planning. No preamble.
- Do NOT repeat or quote the English source.
- Keep every citation key EXACTLY as-is, e.g. [BDA2002-6] must appear unchanged.
- Do not add, remove, or reinterpret facts.

Example input:  "You need NBA approval before filing [BDA2002-6]."
Example output: "आपको [BDA2002-6] दायर करने से पहले NBA की स्वीकृति चाहिए।"

Text to translate:
"""


class Composer:
    """Thin OpenAI-compatible chat client (works with Groq, nara router, etc.)."""

    def __init__(
        self,
        model: Optional[str] = None,
        api_key: Optional[str] = None,
        api_base: Optional[str] = None,
        timeout_s: float = 60.0,
    ):
        self.api_base = (api_base or os.environ.get("LLM_API_BASE") or "").rstrip("/")
        self.api_key = api_key or os.environ.get("LLM_API_KEY") or os.environ.get("GROQ_API_KEY")
        self.model = model or os.environ.get("LLM_MODEL") or "llama-3.1-8b-instant"
        if not self.api_base and self.api_key:
            # legacy default: Groq
            self.api_base = "https://api.groq.com/openai/v1"
        self.timeout_s = timeout_s
        self._client: Optional[httpx.Client] = None
        if self.api_key and self.api_base:
            self._client = httpx.Client(
                base_url=self.api_base,
                headers={"Authorization": f"Bearer {self.api_key}"},
                timeout=timeout_s,
            )

    @property
    def available(self) -> bool:
        return self._client is not None

    def _chat(self, system: str, user: str, max_tokens: int = 700, temperature: float = 0.15) -> str:
        resp = self._client.post(
            "/chat/completions",
            json={
                "model": self.model,
                "messages": [
                    {"role": "system", "content": system},
                    {"role": "user", "content": user},
                ],
                "max_tokens": max_tokens,
                "temperature": temperature,
            },
        )
        resp.raise_for_status()
        data = resp.json()
        msg = data["choices"][0]["message"]
        content = msg.get("content")
        if not content:
            # some free-tier models return null content; try reasoning, then
            # streaming-style delta, else fail loudly with what we got
            content = msg.get("reasoning") or msg.get("reasoning_content") or ""
            if not content:
                raise RuntimeError(f"empty completion content: {json.dumps(data)[:300]}")
        return content.strip()

    def _user_prompt(self, question: str, retrieved: list[Clause],
                     history: list[dict] | None = None) -> str:
        """Build the user-turn content shared by compose() and compose_stream()."""
        ctx = "\n\n".join(
            f"[{c.cite_key}] ({c.jurisdiction}) {c.source} {c.clause_ref} — {c.title}\n{c.text}"
            for c in retrieved
        )
        parts = []
        if history:
            convo = "\n".join(f"{'Q' if h['role'] == 'user' else 'A'}: {h['text']}" for h in history[-4:])
            parts.append(f"EARLIER CONSULTATION (for context only, do not re-cite):\n{convo}")
        parts.append(f"CONTEXT CLAUSES:\n{ctx}")
        parts.append(f"QUESTION: {question}")
        parts.append("Answer per the strict rules.")
        return "\n\n".join(parts)

    def compose(self, question: str, retrieved: list[Clause],
                history: list[dict] | None = None, strictness: int = 0) -> str:
        if not self.available:
            raise RuntimeError("LLM not configured (set LLM_API_BASE, LLM_MODEL, LLM_API_KEY)")
        if not retrieved:
            return (
                "I cannot answer this from the available provisions. "
                "Please consult the Ministry of Ayush or a legal professional."
            )
        rules = SYSTEM_PROMPT
        if strictness > 0:
            rules += (
                f"\n\nIMPORTANT: your previous attempt had {strictness} uncited sentences rejected. "
                "Every single factual sentence MUST end with at least one bracketed citation key. "
                "No exceptions."
            )
        raw = self._chat(rules, self._user_prompt(question, retrieved, history))
        return strip_reasoning_leak(raw)

    def compose_stream(self, question: str, retrieved: list[Clause],
                       history: list[dict] | None = None) -> "Iterator[str]":
        """Streaming variant of compose — yields text deltas as they arrive.

        Used for the SSE /ask/stream endpoint; the non-streaming compose()
        remains the audited path of record.
        """
        if not self.available:
            raise RuntimeError("LLM not configured")
        resp = self._client.stream(
            "POST",
            "/chat/completions",
            json={
                "model": self.model,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": self._user_prompt(question, retrieved, history)},
                ],
                "max_tokens": 700,
                "temperature": 0.15,
                "stream": True,
            },
        )
        with resp as r:
            r.raise_for_status()
            for line in r.iter_lines():
                if not line:
                    continue
                text = line if isinstance(line, str) else line.decode("utf-8")
                if not text.startswith("data:"):
                    continue
                payload = text[5:].strip()
                if payload == "[DONE]":
                    break
                try:
                    import json as _json
                    delta = _json.loads(payload)["choices"][0]["delta"].get("content")
                except (ValueError, KeyError, IndexError):
                    continue
                if delta:
                    yield delta

    def translate_hi(self, text: str) -> str:
        if not self.available:
            raise RuntimeError("LLM not configured")
        out = self._chat(TRANSLATE_PROMPT, text, max_tokens=900, temperature=0.1)
        return strip_reasoning_leak(out)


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


def strip_reasoning_leak(text: str) -> str:
    """Remove reasoning-model artifacts from translation or composition output.

    Reasoning models sometimes prepend analysis ("Analyze the Source Text...",
    "The user asks...", "Let's draft: ...") or append word count checks.
    """
    import re as _re

    t = text.strip()
    # Check for English draft markers from reasoning models
    draft_match = _re.search(r"(?im)(?:^|\n)\s*(?:let['’]s draft|final answer|final draft|draft)\s*:\s*\n*", t)
    if draft_match:
        t = t[draft_match.end():].strip()

    # Check for trailing scratchpad notes
    trail_match = _re.search(r"(?im)\n\s*(?:check word count|word count|total\s*~|notes?)\b", t)
    if trail_match:
        t = t[:trail_match.start()].strip()

    # remove explicit final-answer labels
    t = _re.sub(
        r"(?im)^[^\u0900-\u097F]{0,80}?(?:final answer|answer|translation|अनुवाद)\s*[:\-–—]\s*",
        "", t,
    )
    dev = _re.search(r"[\u0900-\u097F]", t)
    if dev:
        # walk back from the first Devanagari glyph to the start of its line
        start = t.rfind("\n", 0, dev.start()) + 1
        prefix = t[:start].strip()
        # prefix is reasoning scaffolding if it has no Hindi
        if prefix and not _re.search(r"[\u0900-\u097F]", prefix):
            t = t[start:].strip()
    # clean leading list scaffolding on the remaining translation
    t = _re.sub(r"^[\*\-\u2022\d\.\)\s]+", "", t)
    return t.strip()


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
