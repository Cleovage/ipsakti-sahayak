# Architecture — IP-SAKTI Sahayak

```
┌─────────────────────────── Browser ───────────────────────────┐
│  Next.js 14 (App Router) · http://localhost:3000              │
│  app/page.tsx  chat UI · EN/HI toggle · Web Speech API       │
│  app/error.tsx · not-found.tsx · loading.tsx  (resilience)    │
└──────────────────────────────┬───────────────────────────────┘
                               │ POST /ask {question, lang}
                               │ GET /health
                               ▼
┌──────────────────── FastAPI backend :8000 ───────────────────┐
│ main.py                                                       │
│  ├─ LRU answer cache (128, keyed question+lang)              │
│  ├─ engine/retrieval.py                                       │
│  │    BM25 (k1=1.5, b=0.75), field boosts (kw×3, title×2),    │
│  │    EN+Devanagari tokenizer with stopword filter,           │
│  │    min_score floor → refusal path on off-topic queries     │
│  ├─ [LLM mode]      engine/composer.py → Groq llama-3.1-8b   │
│  ├─ [offline mode]  _answer_from_clauses() extractive         │
│  ├─ Citation pipeline (both modes):                            │
│  │    normalize_inline_citations → audit_citations →          │
│  │    extract_citations   (uncited/unknown-key ⇒ dropped)     │
│  └─ config.py — env: GROQ_API_KEY · GROQ_MODEL ·              │
│     CORS_ORIGINS · MAX_CLAUSES_RETURNED · LOG_LEVEL           │
└──────────────┬─────────────────────────┬──────────────────────┘
               │                         │
   data/clauses_*.jsonl        [optional] Groq cloud API
   52 provisions, JSONL        (absent ⇒ offline-extractive,
   jurisdiction IN/INT          badged honestly in /health)
```

## The three guarantees

1. **No hallucinated citations.** The auditor only accepts cite keys present in the retrieved set for that request; anything else is dropped before the response is built. `dropped_sentences` in every response is the visible proof.
2. **Jurisdiction honesty.** Every clause is tagged IN or INT; the UI badges each source card. Indian law and international treaties never blur together.
3. **Graceful degradation.** No API key, no network, dead backend-of-LLM → the system still serves extractive, fully-cited answers, or refuses cleanly on out-of-corpus questions. `/health` always tells the truth about which mode you're in.

## Request flow (offline mode)

`question → tokenize (stopword-filtered) → BM25 top-6 above score floor → extractive composer (clause sentences + [KEY]) → citation audit → response (answer, citations[], dropped, latency)`

Cache short-circuits at the top for repeat (question, lang) pairs; the `cached: true` flag is exposed for demos.

## Why no vector DB

Corpus is 52 clauses → ~600 at finale scale. BM25 with field boosts beats a naive embedding setup at this size, runs offline with zero infra, and every retrieval decision is inspectable (you can print the scores). `engine/retrieval.py` isolates the search interface so a hybrid BM25+dense reranker can be slotted in behind the same `search()` signature when the corpus justifies it.

## Scaling notes

- **Corpus growth:** add JSONL files; index builds at startup (~ms for thousands of clauses). Re-benchmark `min_score` if precision degrades.
- **Concurrency:** uvicorn workers are stateless except the answer cache (per-process). Fine for demo; move cache to Redis if you shard.
- **The one gap to close for real deployment:** corpus is abridged summaries — swap in verbatim statute text (see docs/datasets.md) before claiming statutory accuracy anywhere in the product.
