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
_DEV_RE_SEARCH = re.compile(r"[\u0900-\u097F]").search

# English + common Hindi stopwords: carry no legal meaning, and without
# filtering they give every query a nonzero BM25 score (hallucination risk:
# "how do i bake a cake" matched provisions via "i", "do", "a").
_STOPWORDS = frozenset("""
i a an the do does did is are was were be been being to of in on for with and or
not no how what when where which who whom why can could should would will shall
may might must have has had it its this that these those my me mine we our us
you your he she they them their as at by from up about into over after again
further then once here there all any both each few more most other some such
only own same so than too very just now also world get tell need want know give
please like using use make take thing things stuff
""".split())
# Hindi → English legal-domain glossary: applied BEFORE tokenization so
# Devanagari queries retrieve English clauses by meaning (BM25 has no
# cross-lingual signal of its own). Keys are common spoken/legal Hindi terms.
_GLOSSARY_HI2EN = {
    "पेटेंट": "patent", "पेटन्ट": "patent", "स्वीकृति": "approval", "अनुमति": "approval",
    "अश्वगंधा": "ashwagandha", "ब्राह्मी": "brahmi", "औषधि": "medicine drug",
    "दवा": "medicine drug", "फार्मूला": "formulation", "नुस्खा": "formulation",
    "विदेश": "foreign abroad", "विदेशी": "foreign", "भारत": "india",
    "बायोडाइवर्सिटी": "biodiversity", "जैव": "biological", "वाणिज्यिक": "commercial",
    "बिक्री": "sale commercial", "निर्यात": "export", "बाज़ार": "market",
    "ट्रेडमार्क": "trademark brand", "ब्रांड": "brand trademark", "नाम": "name",
    "कानून": "law act", "अधिनियम": "act law", "धारा": "section clause",
    "पंजीकरण": "registration", "लाइसेंस": "licence manufacturing",
    "विज्ञापन": "advertisement", "दावा": "claim", "इलाज": "treatment cure",
    "किसान": "farmer", "बीज": "seed variety", "पौधा": "plant",
    "क्लासिकल": "classical", "पारंपरिक": "traditional",
    "पारंपरिक ज्ञान": "traditional knowledge",
    "कंपनी": "company entity", "स्टार्टअप": "startup",
    "फाइलिंग": "filing", "फाइल": "filing file", "दायर": "filing file",
    "शुल्क": "fee", "लागत": "cost fee", "समय": "time timeline",
    "क्या": "", "मुझे": "", "चाहिए": "", "के": "", "की": "", "का": "", "लिए": "",
    "में": "", "से": "", "है": "", "हैं": "", "और": "", "को": "", "पर": "",
    "यह": "", "ये": "", "भी": "", "हो": "", "कौन": "", "सा": "", "पड़ता": "",
    "पड़ना": "", "जाता": "", "है कि": "", "सकता": "", "कैसे": "", "क्यों": "",
}


def _apply_glossary(text: str) -> str:
    """Replace known Devanagari terms with their English equivalents.

    Longest keys first so multi-word entries win over their parts.
    """
    if not _DEV_RE_SEARCH(text):
        return text
    out = text
    for k in sorted(_GLOSSARY_HI2EN, key=len, reverse=True):
        v = _GLOSSARY_HI2EN[k]
        if k in out:
            out = out.replace(k, f" {v} " if v else " ")
    return out


def tokenize(text: str) -> list[str]:
    """Lowercase latin, gloss Devanagari→English, strip punctuation + stopwords."""
    return [t for t in _TOKEN_RE.findall(_apply_glossary(text.lower())) if t not in _STOPWORDS]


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
    # Additive provenance/status metadata.  Defaults keep the original JSONL
    # records loadable without inventing URLs or verification dates.
    text_status: str = "abridged_demo"
    authority_level: str = "unknown"
    source_url: str | None = None
    source_published_date: str | None = None
    last_verified_date: str | None = None
    language_available: list[str] = field(default_factory=lambda: ["en"])
    related_keys: list[str] = field(default_factory=list)
    status_note: str | None = None

    @classmethod
    def from_dict(cls, d: dict) -> "Clause":
        abridged = bool(d.get("abridged", True))
        text_status = d.get("text_status")
        if not text_status:
            # All legacy records are abridged summaries.  For a legacy record
            # explicitly marked non-abridged, do not guess whether it is
            # verbatim; retain an honest unknown status instead.
            text_status = "abridged_demo" if abridged else "unknown"

        language_available = d.get("language_available")
        if language_available is None:
            language_available = ["en"]
        elif isinstance(language_available, str):
            language_available = [language_available]
        else:
            language_available = list(language_available)

        related_keys = d.get("related_keys")
        if related_keys is None:
            related_keys = []
        elif isinstance(related_keys, str):
            related_keys = [related_keys]
        else:
            related_keys = list(related_keys)

        def optional_text(key: str) -> str | None:
            value = d.get(key)
            return value if value not in (None, "") else None

        return cls(
            cite_key=d["cite_key"],
            jurisdiction=_norm_tag(d.get("jurisdiction", "IN")),
            source=d.get("source", ""),
            clause_ref=d.get("clause_ref", ""),
            title=d.get("title", ""),
            text=d.get("text", ""),
            keywords=list(d.get("keywords", [])),
            abridged=abridged,
            note=d.get("note", ""),
            text_status=text_status,
            authority_level=d.get("authority_level") or "unknown",
            source_url=optional_text("source_url"),
            source_published_date=optional_text("source_published_date"),
            last_verified_date=optional_text("last_verified_date"),
            language_available=language_available,
            related_keys=related_keys,
            status_note=optional_text("status_note"),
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

    def search(self, query: str, top_k: int = 6, jurisdiction: str | None = None,
               min_score: float = 1.0) -> list[tuple[Clause, float]]:
        """Return (clause, score) pairs above min_score, best first.

        Quality floors:
          * score >= min_score, AND
          * at least 1 distinct query token matched the clause.
          * for multi-word queries, requires at least 2 token matches or a strong
            match score (>= 2.0) to filter generic single-word collisions.
        """
        q = tokenize(query)
        if not q:
            return []
        wanted = _norm_tag(jurisdiction) if jurisdiction else None
        scored = []
        for i, c in enumerate(self.clauses):
            if wanted and c.jurisdiction != wanted:
                continue
            s = self._score(q, i)
            if s < min_score:
                continue
            matched = sum(1 for t in set(q) if t in self.tf[i])
            if matched >= 1:
                # For multi-token queries, require at least 2 distinct token matches
                # or a very high score (>= 4.2) to prevent accidental 1-word collisions
                # (e.g. "final" in "Who won the cricket world cup final?")
                if len(set(q)) > 1 and matched < 2 and s < 4.2:
                    continue
                scored.append((c, s))
        scored.sort(key=lambda x: -x[1])
        return scored[:top_k]


_GREETING_RE = re.compile(
    r"^\s*(?:"
    r"hi+|hello+|hey+|greetings|namaste+|namaskar+|pranam+|"
    r"good\s+(?:morning|afternoon|evening|day)|"
    r"who\s+are\s+you|what\s+is\s+(?:this|ip-sakti|ipsakti)|what\s+can\s+you\s+do|how\s+can\s+you\s+help|"
    r"help|menu|start|thanks|thank\s+you|dhanyawad|howdy|sup|"
    r"नमस्ते|प्रणाम|हाय|हेलो|सुप्रभात|आप\s+कौन\s+हैं|मदद|धन्यवाद"
    r")(?:\s+(?:there|sahayak|bot|ai|assistant|ipsakti|ip-sakti|ji))?[\s\.,!\?]*$",
    re.IGNORECASE,
)


def is_greeting(query: str) -> bool:
    """Check if the user input is a greeting or general conversational hello."""
    return bool(_GREETING_RE.match(query.strip()))


GREETING_ANSWER_EN = (
    "Hello! I am IP-SAKTI Sahayak, your AI guide for Ayurveda intellectual property and regulatory guidance in India. "
    "Ask me about patents, biodiversity, drug licensing, brands, traditional knowledge, and international filing. "
    "The indexed records are abridged demo provisions, not complete law. "
    "For biodiversity or intellectual-property questions, the applicable applicant, resource, registration, and "
    "commercialisation facts must be checked against current requirements; the demo corpus includes unresolved "
    "amendment-era wording and does not establish a blanket NBA approval rule. "
    "This is general guidance from demo provisions, not legal advice."
)

GREETING_ANSWER_HI = (
    "नमस्ते! मैं आईपी-शक्ति सहायक (IP-SAKTI Sahayak) हूँ — भारत में आयुर्वेद बौद्धिक संपदा और विनियामक मार्गदर्शन के लिए आपका सहायक। "
    "आप पेटेंट, जैव विविधता, औषधि लाइसेंस, ब्रांड, पारंपरिक ज्ञान और अंतरराष्ट्रीय फाइलिंग के बारे में पूछ सकते हैं। "
    "सूचीबद्ध रिकॉर्ड संक्षिप्त डेमो प्रावधान हैं, पूरा कानून नहीं। "
    "जैव विविधता या बौद्धिक-संपदा प्रश्नों में वर्तमान आवेदक, संसाधन, पंजीकरण और व्यावसायीकरण आवश्यकताओं की जाँच जरूरी है; "
    "डेमो कॉर्पस में संशोधन-काल की अपुष्ट भाषा है और यह NBA अनुमोदन का कोई सामान्य नियम स्थापित नहीं करता। "
    "यह डेमो प्रावधानों पर आधारित सामान्य मार्गदर्शन है, कानूनी सलाह नहीं।"
)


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
