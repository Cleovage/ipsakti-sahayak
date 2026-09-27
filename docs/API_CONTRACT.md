# API Contract — IP-SAKTI Sahayak

This is the current compatibility contract for the SIH26045 redesign. Frontend work must preserve these shapes unless an additive versioned change is agreed and tested.

## Runtime assumptions

- Backend: FastAPI, normally `http://localhost:8000`.
- Frontend base URL: `NEXT_PUBLIC_API_URL` at build time.
- All substantive answer paths can run without an LLM provider in `offline-extractive` mode.
- Current local data contains 52 records; the product must label them as indexed demo provisions until corpus governance changes that claim.

## `GET /health`

Response `200`:

```json
{
  "status": "ok",
  "clauses": 52,
  "index_ready": true,
  "llm": false,
  "mode": "offline-extractive",
  "model": null
}
```

Semantics:

- `clauses` is the records loaded by the current process, not a target corpus size.
- `llm` and `mode` must reflect actual runtime configuration.
- UI must not show an active/live/verified state based only on a successful health request.

## `GET /corpus`

Response `200`:

```json
{
  "count": 52,
  "sources": ["...", "..."]
}
```

Planned additive fields:

- `source_records` with source URL/status/authority metadata where verified;
- `jurisdictions` counts;
- `text_status` counts;
- `last_verified_date` only when records actually carry it.

Do not display planned target values as current values.

## `POST /ask`

Request:

```json
{
  "question": "Do I need NBA approval to patent an Ashwagandha formulation?",
  "lang": "en",
  "history": [
    {"role": "user", "text": "..."},
    {"role": "assistant", "text": "..."}
  ]
}
```

`lang` currently supports `en` and `hi`. `history` is optional and the backend uses only a bounded recent slice in the composer path.

Substantive response:

```json
{
  "question": "...",
  "lang": "en",
  "mode": "offline-extractive",
  "answer_en": "... [BDA2002-6].",
  "answer_hi": null,
  "citations": [
    {
      "cite_key": "BDA2002-6",
      "jurisdiction": "IN",
      "source": "Biological Diversity Act, 2002 (India)",
      "clause_ref": "Sec. 6",
      "title": "...",
      "text": "...",
      "note": "...",
      "keywords": ["..."],
      "abridged": true
    }
  ],
  "dropped_sentences": 0,
  "cached": false,
  "latency_ms": 1
}
```

Contract rules:

- Inline citation keys in the displayed answer must be a subset of `citations[].cite_key`.
- The UI must not call a response legally supported merely because a key appears; current auditing validates key membership, while semantic entailment remains a corpus/domain-review responsibility.
- `answer_hi: null` is valid in offline substantive-answer mode. The UI must show an explicit limitation and keep the audited English answer.
- `mode: conversational` is used for greetings and has no citations. It must not be presented as a legal answer.
- `mode: offline-extractive` is an honest fallback, not an error.
- `dropped_sentences` is user-visible evidence that unsupported/unknown-citation sentences were withheld; do not hide it.
- `abridged: true` means the text is not full statutory text and must be labelled accordingly.
- `jurisdiction` is currently normalized by the backend loader; UI should support `IN`, `INT`, and future `NEUTRAL` values.

Rate limit response `429`:

```json
{"error": "rate limit exceeded — slow down"}
```

The UI should preserve the question and offer retry after a short wait.

## `POST /ask/stream`

Content type: `text/event-stream`.

Current events:

```text
data: {"t":"delta","v":"preview text"}

data: {"t":"final", "question":"...", "lang":"en", "mode":"llm", "answer_en":"...", "answer_hi":null, "citations":[], "dropped_sentences":0, "cached":false, "latency_ms":123}
```

A refusal currently emits:

```text
data: {"t":"refused"}
```

Frontend safety requirements:

- `delta` is an un-audited preview and must not be rendered as the authoritative legal answer. Buffer it or show neutral progress text until `final` is received.
- `final` is the only authoritative answer event.
- Refusal UI must render an explicit no-evidence state with zero citations and a safe boundary message; it must not leave the user in an indefinite loading state.
- A future additive event may include `stage` values such as `retrieving`, `auditing`, and `translating`.

## `GET /clauses/{cite_key}`

Response `200`:

```json
{
  "cite_key": "BDA2002-6",
  "jurisdiction": "IN",
  "source": "...",
  "clause_ref": "Sec. 6",
  "title": "...",
  "text": "...",
  "keywords": ["..."],
  "abridged": true,
  "note": "..."
}
```

The lookup is case-insensitive. A missing key returns `404` with a FastAPI detail message. The evidence inspector should use the citation object from the answer first, then this endpoint as a fallback.

Planned additive metadata:

```json
{
  "source_url": "...",
  "source_published_date": "...",
  "last_verified_date": "...",
  "text_status": "abridged_demo",
  "authority_level": "primary",
  "status_note": "...",
  "related_keys": ["..."]
}
```

Unknown metadata must not be fabricated.

## `POST /translate`

Request:

```json
{"text":"...", "target":"hi"}
```

Configured-provider response:

```json
{"text":"..."}
```

Offline/unavailable response:

```json
{"text":null,"error":"LLM not configured"}
```

The UI must not present an empty Hindi panel when `text` is null.

## Compatibility tests

Backend tests should cover:

- response keys and citation subset;
- greeting/conversational response;
- refusal/no-citation path;
- Hindi retrieval and null offline translation behavior;
- stream final event and refusal event;
- case-insensitive clause lookup;
- abridged/text-status metadata defaults;
- rate-limit error shape.

Frontend/browser tests should cover:

- final-event-only answer rendering;
- citation click and clause lookup;
- evidence inspector close/focus return;
- safe rendering of `answer_hi: null`;
- no source content obscured by the composer.
