# IP-SAKTI Sahayak 🌿⚖️

**Multilingual, source-cited RAG assistant for Ayurveda IP & regulatory guidance** — built for **Smart India Hackathon 2026**, Problem Statement **SIH26045** (Ministry of Ayush).

> Ask a question about protecting or commercialising an Ayurvedic product — patents, biodiversity clearance, drug licensing, GI, trade marks, export rules. Every sentence in the answer carries a citation to a specific provision, and Indian law is never blurred with international law.

## Why this exists
India's AYUSH startups, researchers and MSMEs must navigate the Patents Act, Biological Diversity Act, Drugs & Cosmetics regime, GI Act, and international instruments (WIPO GRATK 2024, PCT, Nagoya) — simultaneously. No tool answers across them. The result: innovation left under-protected, and traditional knowledge exposed to misappropriation.

## The anti-hallucination guarantee
- **Retrieval-first:** answers are composed ONLY from retrieved clauses.
- **Citation auditor:** any sentence without a valid `[CITE_KEY]` — or citing an unknown key — is dropped before the answer is returned (`engine/composer.py::audit_citations`).
- **Honest refusal:** out-of-corpus questions get an explicit "I cannot answer this" — a feature, not a bug.
- **Offline mode:** no API key? A deterministic extractive fallback keeps the identical API and citation discipline.

## Quick start

```bash
# Backend (port 8000)
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --port 8000

# Frontend (port 3000)
cd frontend
npm install && npm run build
npx next start -p 3000
# open http://localhost:3000
```

Optional LLM mode (Groq, free tier): `set GROQ_API_KEY=...` before starting the backend. Without it, `/health` shows `offline-extractive` and answers are extractive summaries — still fully cited.

## Repo layout
```
backend/
  main.py               FastAPI app: /ask /translate /health /corpus
  engine/retrieval.py   BM25 hybrid retrieval (EN + Devanagari tokenizer)
  engine/composer.py    LLM composer + citation auditor + Hindi translation
  data/clauses_*.jsonl  52 jurisdiction-tagged provisions (abridged demo corpus)
  test_main.py          12 tests — retrieval, auditor, API, Hindi, refusal
frontend/
  app/page.tsx          Chat UI: EN/HI, voice in/out, clickable citations
docs/
  datasets.md           14 verifiable official sources for full corpus
  team-split.md         6-member roles
  build-plan-48h.md     finale run-book
  demo-script.md        5-minute judging demo
```

## Corpus note
Demo clauses are **abridged summaries** written from the official acts (flagged in every record). The finale corpus ingests verbatim text from the 14 official sources in `docs/datasets.md`. TKDL is **not** bulk-downloadable — we use classical-text references and TKDL public abstracts (see datasets.md note).

## Not legal advice
This tool provides general guidance from published provisions. It does not replace a lawyer or the Ministry of Ayush.
