# 48-Hour Build Plan — IP-SAKTI Sahayak (SIH 2026 Finale)

**Baseline walking in:** this repo — FastAPI backend (BM25 retrieval, citation auditor, offline fallback), Next.js UI (voice in/out, citation cards), 52-clause demo corpus, 12 green tests. That covers hours 0–20 of a naive plan already.

## Hour-by-hour

| Hours | Track A — Corpus (2 ppl) | Track B — Product (2 ppl) | Track C — Polish (2 ppl) |
|-------|---------------------------|---------------------------|--------------------------|
| 0–4 | Download all 14 sources (see datasets.md); split PDFs → raw clause text | Swap abridged clauses for verbatim in top-20 demo questions; fix tests | Gold set: write 50 Q→expected-citations pairs |
| 4–8 | Jurisdiction tagging pass over verbatim corpus | Re-run eval: retrieval recall@6 on gold set ≥ 0.9 | Record demo video v1 (safety net) |
| 8–14 | Grow corpus 52 → 600+ clauses | Add answer regenerator (retry when dropped>0) | Draft pitch deck skeleton |
| 14–20 | Quality pass: keyword coverage, dedupe | Blend: cross-language retrieval (HI question → EN clauses) | Gold set v2 with hard negatives |
| 20–26 | **Checkpoint: corpus frozen** | Latency: parallel translate; cache repeated asks | Pitch deck v1 |
| 26–32 | Bonus: clause-linking (see-also graph) | Briefing-PDF download button per answer | 5-min demo script rehearsal #1 |
| 32–40 | Edge-case hardening (ambiguous, multi-regime questions) | Full-run dress rehearsal; fix list | Rehearsal #2 with recorded backup |
| 40–46 | Final corpus lint | Freeze; only showstopper fixes | Judge Q&A prep: 20 anticipated questions |
| 46–48 | Backup laptop mirrors, offline mode verified | `docker compose up` one-command boot | Sleep 4 hours. Seriously. |

## Kill-switch / fallbacks
- **Groq down** → offline-extractive mode (already built; same API shape).
- **Venue Wi-Fi dead** → everything runs localhost; corpus is local JSONL.
- **Voice input flaky** → typed demo questions (script covers both).
- **Judge asks a hard case** → "outside demo corpus" refusal path is a feature, not a bug.

## Definition of done (finale)
1. `pytest` green on demo laptop and backup.
2. 10/10 gold-set demo questions return ≥1 correct citation, 0 hallucinated keys.
3. One command boots full stack; second laptop mirrors repo.
4. 5-min demo + 5 backup questions rehearsed.
