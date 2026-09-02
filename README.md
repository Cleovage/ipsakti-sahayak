# IP-SAKTI Sahayak 🌿⚖️

**Multilingual, source-cited RAG assistant for Ayurveda IP & regulatory guidance** — Smart India Hackathon 2026, Problem Statement **SIH26045** (Ministry of Ayush).

[![CI](https://img.shields.io/badge/CI-github__actions-2088ff?logo=githubactions)](.github/workflows/ci.yml)
[![Backend tests](https://img.shields.io/badge/pytest-14%2F14-brightgreen)](backend/test_main.py)
[![Frontend build](https://img.shields.io/badge/next__build-passing-brightgreen)](frontend)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

> Ask about protecting or commercialising an Ayurvedic product — patents, biodiversity clearance, drug licensing, GI, trade marks, export rules. **Every sentence in the answer carries a citation to a specific provision** (or it's dropped), and Indian law is never blurred with international law.

## The anti-hallucination guarantee

- **Retrieval-first:** answers are composed only from retrieved clauses.
- **Citation auditor:** any sentence without a valid `[CITE_KEY]` — or citing an unknown key — is dropped before the response is built. `dropped_sentences` is exposed in every response.
- **Refusal path:** off-topic questions get zero citations and an explicit "I cannot answer this" (stopword-filtered BM25 + score floor).
- **Offline mode:** no API key? A deterministic extractive fallback keeps the identical API and citation discipline.

## Quick start

```bash
# Backend (port 8000)
cd backend && python -m pip install -r requirements.txt
python -m uvicorn main:app --port 8000

# Frontend (port 3000) — new terminal
cd frontend && npm ci && npm run build
npx next start -p 3000
# → http://localhost:3000
```

Optional LLM mode (Groq free tier): `export GROQ_API_KEY=...` before starting the backend. Without it, `/health` reports `offline-extractive` and answers are extractive — still fully cited.

**Docker:** `docker compose up --build -d` · **Full guide:** [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

**Verify the stack:** `bash scripts/smoke.sh` (6 checks: health, corpus size, citation integrity EN, Devanagari query, refusal path, frontend).

## Environment variables

| Var | Side | Default | Meaning |
|---|---|---|---|
| `GROQ_API_KEY` | backend | unset → offline | Enables LLM + Hindi translation |
| `GROQ_MODEL` | backend | `llama-3.1-8b-instant` | Any Groq model id |
| `CORS_ORIGINS` | backend | localhost:3000 variants | Comma-separated origins |
| `MAX_CLAUSES_RETURNED` | backend | `6` | Retrieval depth |
| `LOG_LEVEL` | backend | `INFO` | Python log level |
| `NEXT_PUBLIC_API_URL` | frontend (build-time) | `http://localhost:8000` | Backend base URL |

## Repo layout

```
backend/            FastAPI · BM25 retrieval · citation auditor · LRU cache
  engine/           retrieval.py (search) · composer.py (LLM + audit)
  data/             52 jurisdiction-tagged provisions (JSONL)
  config.py         env-driven settings
  test_main.py      14 tests (retrieval, auditor, cache, refusal, Hindi)
frontend/           Next.js 14 · glass UI · EN/HI voice · error/loading/404
docs/               datasets · team-split · build-plan-48h · demo-script
                    DEPLOYMENT · ARCHITECTURE
scripts/smoke.sh    6-check end-to-end smoke test
.github/workflows   CI: pytest (3.11) + next build (node 20)
docker-compose.yml  One-command full stack
```

## Documentation

- [Architecture & guarantees](docs/ARCHITECTURE.md) — request flow, why no vector DB, scaling notes
- [Deployment](docs/DEPLOYMENT.md) — local, Docker, Render + Vercel free tiers
- [Corpus sources](docs/datasets.md) — 14 official portals for the verbatim-text corpus
- [Contributing](CONTRIBUTING.md) — ground rules, frozen API contract, review checklist
- [48h finale plan](docs/build-plan-48h.md) · [Demo script](docs/demo-script.md)

## Corpus note

Demo clauses are **abridged summaries** written from the official acts (flagged in every record). The finale corpus ingests verbatim text from the 14 official sources in `docs/datasets.md`. TKDL is **not** bulk-downloadable — see the datasets note.

## Not legal advice

General guidance from published provisions. Does not replace a lawyer or the Ministry of Ayush.
