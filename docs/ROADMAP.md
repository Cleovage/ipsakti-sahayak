# Upgrade Roadmap — IP-SAKTI Sahayak

Three-layer task system (strategic → tactical → operational). Status: ✅ done · 🔨 in-flight · ⏳ queued · 🧊 scale-up (post-SIH) · ⛔ blocked.

## Strategic goals
1. Zero dead wait — answers must feel live even when the model thinks for 20s
2. Conversational — follow-ups work like a real consultation
3. Language-honest — Hindi retrieval as strong as English
4. Judge-proof — every claim verifiable, system observable

## Tactical board

| # | Upgrade | Layer | Owner | Status |
|---|---|---|---|---|
| U1 | Streaming answers (SSE) | RAG+UI | orchestrator | 🔨 |
| U2 | Multi-turn context | RAG | orchestrator | 🔨 |
| U3 | Cross-lingual retrieval (Devanagari glossary) | RAG | orchestrator | 🔨 |
| U4 | Retry-on-dropped (once, stricter) | RAG | orchestrator | 🔨 |
| U5 | Rate limiting (token bucket) | Ops | orchestrator | 🔨 |
| U6 | Gold-set eval harness + recall gate | QA | eval-agent | 🔨 |
| U7 | Copy / regenerate / share buttons | UI | FE-agent | ⏳ |
| U8 | Chat persistence (localStorage) | UI | FE-agent | ⏳ |
| U9 | Briefing-PDF download | Product | — | ⏳ |
| U10 | Jurisdiction filter toggle | UI | — | ⏳ |
| U11 | Hybrid dense retrieval (BGE-M3 rerank) | RAG | — | 🧊 |
| U12 | Verbatim corpus ingestion (52→600) | Data | — | 🧊 (docs/datasets.md) |
| U13 | Playwright E2E demo flow | QA | — | ⏳ |
| U14 | Frontend unit tests | QA | — | ⏳ |
| U15 | /metrics + JSON logs | Ops | — | ⏳ |
| U16 | Mobile 375px pass | UI | — | ⏳ |
| U17 | GitHub push → real CI · Render/Vercel deploy | Ops | human | ⛔ needs remote |
| U18 | SECURITY.md · CoC · issue templates | Ops | — | ⏳ |

## Operational log
- 2026-09-02: board created; U1–U6 dispatched/in-flight.
