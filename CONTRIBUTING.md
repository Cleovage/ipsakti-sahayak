# Contributing — IP-SAKTI Sahayak

## Setup

```bash
git clone <repo> && cd ipsakti-sahayak
# backend
cd backend && python -m pip install -r requirements.txt
# frontend (new terminal)
cd frontend && npm ci
```

## Ground rules

1. **Tests stay green.** `cd backend && python -m pytest test_main.py -q` → all pass. CI enforces this on every push.
2. **The API contract is frozen** between `backend/main.py` and `frontend/app/page.tsx`. If you change a request/response field, change both sides + the tests in the same commit.
3. **The citation discipline is the product.** Never bypass `audit_citations()` — every factual sentence ships with a valid cite key or gets dropped. If you change the auditor, add a test showing an uncited sentence is still dropped.
4. **Offline mode must keep working.** No GROQ_API_KEY → app must still serve cited answers. Don't add a dependency on any external service in the request path.
5. **Corpus changes go through JSONL.** New clauses: add a file `backend/data/clauses_*.jsonl` with all fields (`cite_key` unique, `jurisdiction` IN|INT, `keywords` for retrieval). Abridged text must carry `abridged: true` + a `note`.

## Workflow

- Branch from `main`: `feat/<short-name>` or `fix/<short-name>`.
- One logical change per PR. Run tests + `npm run build` + `bash scripts/smoke.sh` (stack must be running) before pushing.
- Commit format: `<area>: <what changed> (backend|frontend|docs|infra)`.
- PRs need: green CI, a one-line "verified by" note (which command you ran).

## Review checklist (for reviewers)

- [ ] Tests green, no new deps without justification
- [ ] Citation auditor behavior unchanged (or test updated)
- [ ] No secrets in code — env vars only
- [ ] UI changes checked at 1280px and 375px
- [ ] If API touched: contract doc in this file updated
