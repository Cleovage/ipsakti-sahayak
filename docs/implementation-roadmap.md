# Implementation Roadmap — IP-SAKTI Sahayak

This roadmap sequences the redesign so the team gets a working, judgeable product after every phase. It assumes the repository currently contains uncommitted backend/frontend changes; inspect and preserve them before implementation.

## Working rules

- Freeze the API contract before coupled frontend/backend work.
- Keep the offline extractive mode working after every slice.
- Prefer additive schema/API changes with backward-compatible defaults.
- Use one branch/checkpoint per phase and run verification before moving on.
- Do not add a button until its handler and test exist.
- Do not use screenshot files as a design source for this plan; capture new screenshots only after implementation for QA evidence.

## Phase 0 — Baseline and protection

### Deliverables

- Baseline test/build log in the team’s task tracker or release note.
- `docs/API_CONTRACT.md` with current endpoint/event shapes.
- Secret scan result.
- A clean checkpoint or clearly documented dirty-tree boundary.

### Steps

1. Run `python -m pytest -q` from `backend/`.
2. Run `npm ci`, `npm run lint`, and `npm run build` from `frontend/`.
3. Run `bash scripts/smoke.sh` against a running stack.
4. Run `git status --short` and preserve unrelated changes.
5. Scan repository/history for API-key patterns without printing secret values.
6. Record existing failures rather than treating them as redesign regressions.

### Exit gate

The team knows the baseline, no secrets are introduced, and the API contract is frozen.

## Phase 1 — Design foundation

### Deliverables

- `DESIGN.md` implemented as CSS/Tailwind tokens.
- New shell and component boundaries.
- Welcome state with real prompt examples.
- Fixture state that renders loading, answer, refusal, and evidence selection.

### Frontend tasks

1. Create `frontend/lib/types.ts` and move shared response types there.
2. Create the component folders described in the master plan.
3. Replace glass/aurora dominant styling with paper/forest tokens.
4. Add semantic shell with desktop/tablet/mobile regions.
5. Add `BrandMark` SVG.
6. Add status component that reads `/health` truthfully.
7. Replace starter chips with prompt cards and trust strip.
8. Keep the existing SSE parser behind a small consultation adapter.

### Exit gate

A first-time judge can explain the product and start a known question without reading docs.

## Phase 2 — Evidence-led answer flow

### Deliverables

- Verdict/direct answer/regime/points/next steps/evidence hierarchy.
- Evidence rail/sheet with keyboard and mobile behavior.
- Improved loading/error/refusal states.

### Frontend tasks

1. Implement robust answer section parsing.
2. Render citation buttons with human-readable labels.
3. Open the exact record in the evidence inspector.
4. Add withheld-claim boundary panel.
5. Add English/Hindi labelled output panels.
6. Add copy/listen actions with accessible names.
7. Reserve layout space for composer; remove content occlusion.
8. Add evidence drawer focus management and Escape close.

### Exit gate

All three hero prompts return a readable answer; each citation can be inspected; no source content is hidden.

## Phase 3 — Safe productivity features

### Deliverables

- Local consultation history.
- Corpus/transparency screen.
- Reviewer guide route.
- Optional briefing download if complete.

### Tasks

1. Store minimal local history and provide clear/reset action.
2. Add `/corpus` UI from real `/corpus` metadata.
3. Add `/reviewer` with deterministic prompts and expected checks.
4. Implement `briefing.py` only if the PDF can be tested for page count and text extraction.
5. If briefing is not complete, remove the CTA and document it as deferred.

### Exit gate

The tool is useful after a first question, transparent about data, and has no dead controls.

## Phase 4 — Corpus and backend trust hardening

### Deliverables

- Additive record metadata.
- 50-case gold set.
- Updated API tests and refusal/jurisdiction checks.
- Honest corpus/source docs.

### Tasks

1. Add `text_status`, `authority_level`, `source_url`, and verification metadata with defaults.
2. Update serialization in `/ask`, `/corpus`, and `/clauses/{cite_key}`.
3. Add source-status/treaty-status prompt constraints.
4. Add expected jurisdiction and refusal fields to gold cases.
5. Run manual/domain review of the ten judge paths.
6. Update README and UI copy from generic `52 provisions` to `52 indexed demo provisions` where appropriate.

### Exit gate

No record’s authority/status is overstated, and gold recall/refusal/jurisdiction gates pass.

## Phase 5 — Quality, rehearsal, and freeze

### Deliverables

- `docs/qa-release-gates.md` sign-off.
- New responsive/accessibility evidence.
- Timed demo recording and backup runbook.

### Tasks

1. Run browser tests at 360, 390, 768, 1024, 1280, and 1440px.
2. Run keyboard and 200% zoom checks.
3. Run frontend lint/build and backend tests.
4. Run smoke test with cloud provider absent.
5. Rehearse the five-minute script three times.
6. Freeze corpus/UI except showstopper fixes.
7. Mirror the stack to a second laptop.

### Exit gate

The product boots locally, handles offline mode, demonstrates evidence, refuses safely, and survives the judge flow.

## Deferred backlog

- Accounts and authentication.
- Cloud sync.
- Social/share links.
- Analytics dashboard.
- Hybrid dense retrieval at scale.
- Full multilingual expansion beyond English/Hindi.
- Official filing/approval integrations.
- Large corpus ingestion after governance and legal review.
