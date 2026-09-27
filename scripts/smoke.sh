#!/usr/bin/env bash
# IP-SAKTI Sahayak — smoke a running stack; no cloud model required.
# Usage: bash scripts/smoke.sh [API_URL] [WEB_URL]
# EXPECTED_CLAUSES defaults to the current demo corpus (52).
set -u
API="${1:-http://localhost:8000}"
WEB="${2:-http://localhost:3000}"
EXPECTED_CLAUSES="${EXPECTED_CLAUSES:-52}"
command -v python >/dev/null 2>&1 || { echo 'python is required' >&2; exit 2; }

python - "${API%/}" "${WEB%/}" "$EXPECTED_CLAUSES" <<'PY'
import json
import re
import sys
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

api, web, expected_raw = sys.argv[1:]
try:
    expected = int(expected_raw)
    if expected < 1:
        raise ValueError("must be positive")
except ValueError:
    print(f"EXPECTED_CLAUSES must be a positive integer, got {expected_raw!r}", file=sys.stderr)
    sys.exit(2)

passed = failed = 0
health = None

def get(url, payload=None, *, json_response=True):
    data = None if payload is None else json.dumps(payload, ensure_ascii=False).encode("utf-8")
    request = Request(url, data=data, headers={"Content-Type": "application/json"} if data else {})
    try:
        with urlopen(request, timeout=10) as response:
            status = response.status
            body = response.read()
    except HTTPError as exc:
        status = exc.code
        body = exc.read()
    except (URLError, TimeoutError, OSError) as exc:
        raise AssertionError(f"{url}: unreachable ({exc})") from exc
    assert status == 200, f"{url}: HTTP {status} (expected 200)"
    if not json_response:
        return body
    try:
        return json.loads(body)
    except (ValueError, UnicodeDecodeError) as exc:
        raise AssertionError(f"{url}: invalid JSON ({exc})") from exc

def number(value, label):
    assert isinstance(value, int) and not isinstance(value, bool) and value >= 0, f"{label} must be a non-negative integer"

def metadata(record, label):
    """Validate only metadata fields returned by this server version."""
    assert isinstance(record, dict), f"{label} must be an object"
    status = record.get("text_status")
    if status is not None:
        assert status in {"abridged_demo", "verbatim", "practice_note", "secondary_summary", "unknown"}, f"{label}: invalid text_status"
        assert not (record.get("abridged") is True and status == "verbatim"), f"{label}: abridged text labelled verbatim"
    authority = record.get("authority_level")
    if authority is not None:
        assert authority in {"primary", "official_guidance", "practice_note", "secondary", "unknown"}, f"{label}: invalid authority_level"
    url = record.get("source_url")
    if url is not None:
        assert isinstance(url, str) and url.startswith(("https://", "http://")), f"{label}: invalid source_url"
    for field in ("source_published_date", "last_verified_date"):
        value = record.get(field)
        if value is not None:
            assert isinstance(value, str) and value.strip(), f"{label}: invalid {field}"
    for field in ("language_available", "related_keys"):
        if field in record:
            value = record[field]
            assert isinstance(value, list) and all(isinstance(x, str) and x for x in value), f"{label}: invalid {field}"
    if "abridged" in record:
        assert isinstance(record["abridged"], bool), f"{label}: abridged must be boolean"

def check(label, fn):
    global passed, failed
    try:
        detail = fn()
    except (AssertionError, KeyError, TypeError, ValueError) as exc:
        failed += 1
        print(f"  FAIL {label}: {exc}")
    else:
        passed += 1
        print(f"  PASS {label}: {detail}")

print("== IP-SAKTI Sahayak smoke test ==")

def check_health():
    global health
    health = get(f"{api}/health")
    assert health.get("status") == "ok", "/health status is not ok"
    assert health.get("index_ready") is True, "/health index_ready is not true"
    count = health.get("clauses")
    number(count, "/health clauses")
    assert count == expected, f"/health clauses={count}, expected={expected}"
    llm = health.get("llm")
    assert type(llm) is bool, "/health llm must be boolean"
    mode = health.get("mode")
    assert mode == ("llm" if llm else "offline-extractive"), f"/health mode={mode!r} contradicts llm={llm}"
    model = health.get("model")
    assert (isinstance(model, str) and bool(model.strip())) if llm else model is None, "model contradicts llm mode"
    return f"mode={mode}, clauses={count}, llm={llm} (declared runtime state)"
check("health truthful mode", check_health)

def check_corpus():
    corpus = get(f"{api}/corpus")
    count = corpus.get("count")
    number(count, "/corpus count")
    assert count == expected, f"/corpus count={count}, expected={expected}"
    if health is not None:
        assert count == health["clauses"], "/corpus count disagrees with /health clauses"
    sources = corpus.get("sources")
    assert isinstance(sources, list) and sources and all(isinstance(s, str) and s.strip() for s in sources), "sources must be nonempty strings"
    detail = f"count={count}, sources={len(sources)}"
    if "source_records" in corpus:
        records = corpus["source_records"]
        assert isinstance(records, list), "source_records must be a list"
        for i, record in enumerate(records):
            metadata(record, f"source_records[{i}]")
            assert isinstance(record.get("source"), str) and record["source"] in sources, f"source_records[{i}]: unknown source"
            if "count" in record:
                number(record["count"], f"source_records[{i}].count")
            for field in ("authority_levels", "text_statuses", "last_verified_dates"):
                if field in record:
                    assert isinstance(record[field], list), f"source_records[{i}].{field} must be a list"
                    for item in record[field]:
                        assert isinstance(item, str) and item.strip(), f"source_records[{i}].{field} contains an empty value"
                        if field == "authority_levels":
                            metadata({"authority_level": item}, f"source_records[{i}]")
                        elif field == "text_statuses":
                            metadata({"text_status": item}, f"source_records[{i}]")
        if records and all("count" in r for r in records):
            assert sum(r["count"] for r in records) == count, "source_records counts do not sum to corpus count"
        detail += f", source_records={len(records)} validated"
    else:
        detail += ", source_records absent (legacy contract)"
    for field in ("jurisdictions", "text_status"):
        if field in corpus:
            counts = corpus[field]
            assert isinstance(counts, dict), f"{field} must be a count map"
            for key, value in counts.items():
                number(value, f"{field}.{key}")
                if field == "jurisdictions":
                    assert key in {"IN", "INT", "NEUTRAL"}, f"unknown jurisdiction {key!r}"
                else:
                    metadata({"text_status": key}, "corpus text_status")
            assert sum(counts.values()) == count, f"{field} counts do not sum to corpus count"
            detail += f", {field} validated"
    return detail
check("corpus count + source metadata", check_corpus)

def validate_answer(body, label):
    answer = body.get("answer_en")
    cards = body.get("citations")
    assert isinstance(answer, str) and answer.strip(), f"{label}: missing answer_en"
    assert isinstance(cards, list) and cards, f"{label}: no citation cards"
    keys = set()
    for i, card in enumerate(cards):
        metadata(card, f"{label} citations[{i}]")
        key = card.get("cite_key")
        assert isinstance(key, str) and key, f"{label}: citation key missing"
        keys.add(key)
        for field in ("jurisdiction", "source", "clause_ref", "title", "text"):
            assert isinstance(card.get(field), str) and card[field].strip(), f"{label}: {key} missing {field}"
    inline = set(re.findall(r"\[([A-Z0-9-]+)\]", answer))
    assert inline, f"{label}: no inline citation keys"
    assert inline <= keys, f"{label}: unmatched inline keys {sorted(inline - keys)}"
    number(body.get("dropped_sentences"), f"{label}.dropped_sentences")
    number(body.get("latency_ms"), f"{label}.latency_ms")
    return keys

def check_english():
    body = get(f"{api}/ask", {"question": "Do I need NBA approval to patent an Ashwagandha formulation?", "lang": "en"})
    keys = validate_answer(body, "English")
    card = body["citations"][0]
    clause = get(f"{api}/clauses/{card['cite_key']}")
    metadata(clause, "clause lookup")
    for field in ("cite_key", "jurisdiction", "source", "clause_ref", "text", "abridged"):
        assert clause.get(field) == card.get(field), f"/clauses lookup differs from citation card: {field}"
    for field in ("text_status", "authority_level", "source_url", "last_verified_date"):
        if field in card and field in clause:
            assert card[field] == clause[field], f"/clauses lookup differs from citation card: {field}"
    return f"{len(keys)} cited keys resolve to cards; clause lookup matches; mode={body.get('mode')}"
check("English citation integrity", check_english)

def check_hindi():
    body = get(f"{api}/ask", {"question": "क्या मुझे अश्वगंधा पेटेंट के लिए NBA की स्वीकृति चाहिए?", "lang": "hi"})
    assert body.get("lang") == "hi", "response language is not hi"
    keys = validate_answer(body, "Hindi")
    translation = body.get("answer_hi")
    assert translation is None or isinstance(translation, str) and bool(translation.strip()), "answer_hi present but empty"
    return f"{len(keys)} cited keys retrieved; answer_hi={'available' if translation else 'null (offline allowed)'}"
check("Hindi retrieval", check_hindi)

def check_refusal():
    body = get(f"{api}/ask", {"question": "How do I bake a chocolate cake?", "lang": "en"})
    assert body.get("citations") == [], "off-topic query returned citation cards"
    answer = body.get("answer_en")
    assert isinstance(answer, str), "refusal answer_en missing"
    assert not re.search(r"\[[A-Z0-9-]+\]", answer), "refusal contains inline citations"
    assert not answer.strip() or "cannot answer" in answer.lower(), "zero-citation answer is not a refusal"
    return "zero citation cards; no fabricated inline keys"
check("refusal / zero citations", check_refusal)

def check_frontend():
    body = get(f"{web}/", json_response=False)
    assert body.strip(), "frontend returned empty body"
    return "GET / returned 200 with a nonempty body"
check("frontend serving", check_frontend)

print(f"Result: {passed} passed, {failed} failed")
sys.exit(1 if failed else 0)
PY
