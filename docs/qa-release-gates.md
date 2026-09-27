# QA and Release Gates — IP-SAKTI Sahayak

## Release rule

A surface is demo-ready only when code, evidence, layout, accessibility, and narrative all pass. A passing build alone is not enough.

## Gate 1 — Backend correctness

Run from `backend/`:

```bash
python -m pytest -q
```

Required:

- Existing tests remain green.
- Gold recall gate meets the target documented by the test.
- Citation auditor rejects unknown keys and counts withheld sentences honestly.
- Empty/off-topic queries return no fabricated citations.
- Hindi query retrieval passes the reviewed cases.
- Rate limit and provider-failure paths return safe, understandable responses.
- `/health` reflects actual mode and clause count.
- New record metadata serializes without breaking old JSONL records.

## Gate 2 — Frontend quality

Run from `frontend/`:

```bash
npm ci
npm run lint
npm run build
```

Required:

- 0 lint errors/warnings under the chosen linter.
- 0 TypeScript/build errors.
- No dead imports, debug output, or provider secrets.
- Any new dependency is justified and installable offline from the lockfile/cache strategy.

## Gate 3 — API and stream integration

Verify against a running stack:

- `GET /health` returns 200 and truthful `mode`.
- `GET /corpus` returns actual count/source list.
- `POST /ask` returns valid `answer_en`, `citations`, `mode`, `dropped_sentences`, and `latency_ms`.
- `POST /ask/stream` emits deltas followed by one audited `final` or a deliberate refusal event.
- Frontend never treats an un-audited delta as the answer of record.
- Citation keys in displayed answer are a subset of displayed citation cards.
- Clicking a citation opens the exact same record as `/clauses/{cite_key}`.

## Gate 4 — Responsive layout

Test at 360, 390, 768, 1024, 1280, and 1440 CSS pixels.

Check:

- No horizontal scroll.
- No clipped headings, buttons, badges, or Devanagari glyphs.
- Composer never covers answer/evidence text.
- Evidence rail becomes a usable drawer/sheet at tablet/mobile sizes.
- Source excerpts remain selectable and readable.
- Long questions wrap without breaking layout.
- Empty, loading, answer, error, refusal, and selected-evidence states all fit the viewport sensibly.
- At 200% zoom, navigation and form controls remain usable.

## Gate 5 — Accessibility

Keyboard:

1. Header navigation.
2. Prompt cards.
3. Composer and language control.
4. Voice and submit.
5. Answer actions.
6. Inline citations.
7. Evidence inspector controls.
8. Close and focus return.

Required:

- Visible focus state for every interactive element.
- Buttons use `button`, links use `a`, fields have labels.
- Citation controls have human-readable accessible names.
- Selected language uses `aria-pressed` or equivalent.
- Evidence drawer/modal has `role="dialog"`, label, close button, Escape handling, focus trap/return.
- Streaming status uses a polite live region without announcing every token.
- Language attributes are correct for English and Hindi text.
- Color is never the only indication of jurisdiction, warning, or runtime state.
- Reduced motion disables non-essential animation.

## Gate 6 — Content and trust

For each of the five judge paths:

- Direct answer is supported by at least one expected record.
- All displayed factual answer sentences have valid citation keys.
- Jurisdiction label matches records.
- Source title, clause reference, and text status match the record.
- Abridged records say `Abridged demo excerpt`.
- Practice notes are not styled as primary statutory text.
- Treaty status is not overstated.
- Next steps are supported or explicitly marked as professional verification.
- Disclaimer is visible and readable.

## Gate 7 — Demo smoke test

Run:

```bash
bash scripts/smoke.sh
```

The smoke test must cover:

1. Backend health.
2. Corpus count.
3. English citation integrity.
4. Hindi retrieval.
5. Refusal path.
6. Frontend 200.
7. If implemented, briefing output and PDF validity.

## Gate 8 — Security and privacy

- API keys exist only in process environment variables.
- No keys in source, `.env` tracked files, git history, screenshots, or logs.
- Browser local history stores only the minimum intended fields.
- Provider errors are not shown with credentials or raw request payloads.
- No user question is sent to a provider unless the configured runtime path requires it and the privacy copy says so.
- There are no fabricated external source links.

## Gate 9 — Visual critic score

Score 0–10 and record the result for the release candidate:

| Category | Minimum |
|---|---:|
| Product clarity | 8 |
| Visual trust | 8 |
| Evidence integrity | 8 |
| Responsive polish | 8 |
| Accessibility | 8 |
| Claim alignment | 8 |
| Conversion/demo path | 8 |
| Distinctiveness | 8 |

If any category is below 8, revise or defer release. Do not excuse a weak trust or accessibility score because the page is “only a demo.”

## Gate 10 — Human review

Obtain a domain review for the top ten answer/source pairs. Record:

- reviewer name/role (if they consent);
- date;
- records reviewed;
- concerns;
- resolution;
- final status.

Do not write a false approval statement if review has not happened.

## Release checklist

- [ ] Baseline known and unrelated user changes preserved.
- [ ] `DESIGN.md` tokens implemented.
- [ ] Welcome/answer/evidence/refusal states complete.
- [ ] API contract tests pass.
- [ ] Gold-set/refusal/jurisdiction gates pass.
- [ ] Frontend lint/build pass.
- [ ] Smoke script pass.
- [ ] Responsive/accessibility pass.
- [ ] Offline mode pass.
- [ ] Five-minute demo rehearsed three times.
- [ ] Backup machine or recording ready.
- [ ] Human content review recorded.
- [ ] No secrets or overclaims.
