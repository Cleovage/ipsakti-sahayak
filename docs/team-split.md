# Team Split — 6 Members (SIH 2026, PS SIH26045)

## Roles

| # | Role | Owns | Skills needed |
|---|------|------|---------------|
| 1 | **Team Lead / Demo Captain** (TL) | End-to-end story, pitch deck, demo script, timekeeping, judge Q&A | Communication, domain reading |
| 2 | **Backend / RAG Engineer** | `backend/` — FastAPI, retrieval (BM25), API contract, tests | Python, FastAPI, information retrieval |
| 3 | **LLM / Prompt Engineer** | `engine/composer.py` — prompts, citation auditor, Groq integration, EN↔HI quality | LLM APIs, eval, prompt design |
| 4 | **Corpus / Legal-Annot Engineer** | `data/clauses_*.jsonl` — clause extraction from PDFs, jurisdiction + keyword tags, corpus growth | Careful reading, regex/scripting |
| 5 | **Frontend Engineer** | `frontend/` — Next.js chat UI, voice in/out, citation cards, demo polish | React/TS, Tailwind, Web Speech API |
| 6 | **QA / DevOps** | Test suite green, one-command startup (`docker compose` / scripts), screenshots, backup demo video, README | Testing, shell, git |

## Pairings & handoffs
- RAG (2) + LLM (3) share the `/ask` contract — freeze it by hour 8.
- Corpus (4) feeds 2 & 3 — clause JSONL schema is frozen (see `backend/data/`); any new key goes through 4.
- QA (6) owns the 50-question gold set with TL (1); every fix must keep `pytest` green.
- Frontend (5) mocks on the documented API from hour 0; integration by hour 24.

## During the finale (48 h)
- TL enforces: demo-ready branch always deployable; no merging without green tests.
- Night shifts: corpus growth (4) + QA (6) run while 2/3/5 sleep the first night; swap the second.
