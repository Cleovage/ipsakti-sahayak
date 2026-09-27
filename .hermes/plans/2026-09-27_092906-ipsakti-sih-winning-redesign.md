# Comprehensive Redesign Plan — IP-SAKTI Sahayak

> **For Hermes:** Use the `subagent-driven-development` skill to implement this plan task-by-task, but keep changes in `C:\Users\rk107\ipsakti-sahayak` and never modify backend behavior without preserving the citation contract.

**Goal:** Turn IP-SAKTI Sahayak (SIH26045) from a narrow dark chat demo into a memorable, evidence-first AYUSH IP consultation workspace that judges understand in 10 seconds and can verify in 5 minutes.

**Architecture:** Keep the current FastAPI + Next.js 14 architecture and frozen `/ask`, `/ask/stream`, `/health`, `/corpus`, and `/clauses/{cite_key}` contracts. Rebuild the frontend around a warm paper/forest evidence-desk design with three responsive regions: consultation rail, answer workspace, and evidence inspector. Add only the backend metadata and briefing endpoints needed to make the product story truthful and demonstrable; keep deterministic offline behavior as the primary fallback.

**Tech Stack:** Next.js 14 App Router, React 18, TypeScript, Tailwind CSS 3, existing Bricolage Grotesque/Figtree/JetBrains Mono fonts, FastAPI/Pydantic, Python pytest, Playwright for browser QA, ReportLab or an equivalent existing server-side PDF path.

**Planning sources:**
- `C:\Users\rk107\Desktop\sih2026_top3_ideas.pdf` — supplied SIH idea pack, specifically SIH26045 pages/sections 1.1–1.8.
- Existing repository source and docs. Existing screenshot files are excluded from this planning deliverable and are not required for implementation; future screenshots are QA artifacts only.
- `README.md`, `frontend/app/page.tsx`, `frontend/app/globals.css`, `frontend/app/layout.tsx`, `backend/main.py`, `backend/engine/retrieval.py`, `backend/engine/composer.py`, `backend/data/goldset.jsonl`, `docs/ARCHITECTURE.md`, `docs/datasets.md`, `docs/demo-script.md`, and `docs/DEPLOYMENT.md`.

---

## 1. Product north star and non-negotiable decisions

### What the product must communicate

Within the first viewport, a judge must understand:

1. This is for AYUSH researchers, practitioners, cultivators, and startups.
2. It answers IP and regulatory questions across patents, biodiversity, drug licensing, GI, trade marks, export, and traditional knowledge.
3. It is evidence-first: every legal claim is tied to a provision, and unsupported claims are withheld.
4. Indian and international regimes are intentionally separated.
5. It works in English and Hindi, supports voice, and has a local/offline fallback.

### What the product must not imply

- It is not a lawyer, regulator, approval portal, or official Ministry/NBA service.
- The current 52-record demo corpus is not complete law; a direct data count found 52/52 records flagged `abridged` and two records with lowercase `in` tags (normalised by the loader).
- Abridged records are not verbatim statutory text.
- The WIPO GRATK Treaty should not be represented as currently in force unless the corpus contains a current, authoritative status record.
- **Critical pre-demo blocker:** `BDA2002-6` and the TKDL–NBA practice note describe blanket prior NBA approval using pre-amendment wording. Do not use the Ashwagandha hero question to assert that requirement for every applicant until the amended Section 6/7 applicant classes, registration, approval at commercialisation, and applicable rules are rechecked against official NBA consolidated text and domain-reviewed. The current `WGRATK-2024` record also needs treaty entry-into-force/status qualification before the PCT hero path is treated as binding law.
- A green badge is not proof of legal correctness; evidence metadata and corpus provenance must carry that burden. The current citation auditor verifies that a key belongs to the retrieved set, **not** that the claim is semantically entailed by the cited text. Human domain review and claim-level evaluation remain release gates.

### Product promise

Use a short, defensible line everywhere:

> **From Ayurvedic idea to defensible next step — with the provision in view.**

Supporting line:

> Ask in English or Hindi. Get a direct answer, jurisdiction-aware next steps, and an evidence trail you can hand to a mentor or lawyer.

### Design direction

Adopt the repo-level `DESIGN.md` created with this plan. The design language is **Evidence Desk**:

- warm paper canvas, deep forest ink, restrained saffron and indigo accents;
- bracket-and-leaf product mark rather than an emoji or generic sparkle;
- archival rules and evidence cards rather than glassmorphism;
- explicit labels and readable legal text rather than low-contrast decorative metadata;
- no fake seals, official logos, government endorsements, or fabricated testimonials.

### Why the current interface needs a structural redesign

From the source review:

- `frontend/app/page.tsx` is a 746-line monolith that owns data fetching, SSE parsing, conversation state, voice, answer parsing, source cards, and the citation modal.
- `globals.css` is dominated by dark glass, ambient aurora, starfield animation, and three surface variants; this creates atmosphere but makes evidence and safety text secondary.
- The landing state mostly presents a composer and starter chips; it does not explain the user journey, intended users, evidence model, or boundaries strongly enough for a judge.
- The answer renderer splits sentences heuristically and can make legal prose look fragmented; citation chips, list numbering, and source IDs can compete visually.
- The persistent composer is visually docked over the page; the redesign must reserve layout space so evidence is never hidden.
- The existing `lang` model is only `en | hi`; the user-facing controls should use full language names and state what is translated versus what is retrieved. **Important:** offline mode retrieves Hindi questions via glossary but does not produce `answer_hi` for substantive questions; do not pitch full Hindi answers as available without a configured translation model or a separately implemented offline translator.
- The `/ask/stream` UI currently renders raw `delta` text before citation audit; this can temporarily expose unsupported claims. Show a neutral retrieval/audit stage until the audited `final` event, or buffer deltas locally; never display raw legal deltas as substantive answer text.
- Existing source records include `abridged: true`; the UI must make that status visible rather than looking like a complete statute viewer.

---

## 2. Target information architecture

### Primary shell: `/`

Use a three-region responsive shell.

**Desktop (>= 1200px):**

- **Left rail, 224px:** logo, `New consultation`, recent consultation names stored locally, “What we cover” topics, corpus status, and a compact disclaimer.
- **Center workspace, flexible:** page title or active question, answer thread, next-step checklist, follow-up composer.
- **Evidence rail, 360px:** selected provision inspector; default empty state says “Select a citation to inspect the evidence.”

**Tablet (768–1199px):**

- Top bar with product identity and `New consultation`.
- Center workspace full width.
- Evidence rail opens as a drawer from `View evidence`.

**Mobile (<768px):**

- Single column, no fixed overlay.
- Header contains mark, language selector, and menu.
- Evidence inspector opens as a full-height sheet with an explicit close button.
- Composer is part of normal document flow; never cover source cards.

### Secondary routes to plan

Create these only after the core consultation flow passes:

- `/about` — the problem, users, evidence philosophy, and honest limitations.
- `/corpus` — source families, jurisdiction tags, record count, abridged/verified status, and update date.
- `/reviewer` — deterministic 90-second smoke test for judges and mentors.
- `/privacy` — what is processed locally, what is sent to an LLM provider when configured, and what is not retained.
- `/briefing/[id]` or a client-generated download flow — a stable presentation surface for a generated briefing if an ID-based flow is actually implemented.

Do not add routes that are only decorative. Every public route must have truthful copy and a demo use.

---

## 3. Screen-by-screen visual and interaction specification

### 3.1 First-run / empty consultation screen

**Header:**

- Inline leaf + bracket mark.
- `IP-SAKTI` in forest ink, `Sahayak` in saffron or forest tint; do not rely on color alone.
- Status text: `Ready · 52 indexed provisions` or `Offline mode · extractive answers`, driven by `/health`.
- A secondary `About evidence` link.

**Hero/workspace:**

- Eyebrow: `SIH26045 · AYUSH IP & regulatory guidance`.
- H1: `Protect the idea before you scale the product.`
- Body: explain the multi-regime problem in 2–3 lines.
- A compact “how it works” row: `Ask → Retrieve → Audit → Act`.
- Three prominent prompt cards, not generic chips:
  - `Patent + biodiversity` — “Do I need NBA approval to patent an Ashwagandha formulation?”
  - `Traditional knowledge` — “Can I patent a classical Ayurvedic formulation as such?”
  - `International filing` — “What must I disclose when filing abroad via PCT?”
- A trust panel with three facts: `Every factual claim cites a retrieved provision`, `India and international law stay labelled`, `Offline extractive fallback remains available`.

**Composer:**

- Label: `Describe your product, ingredient, process, or market.`
- Placeholder in English: `Example: I developed a Brahmi extract for export. What should I check before filing?`
- Hindi placeholder when Hindi selected.
- Controls with text labels: `English`, `हिन्दी`, `Voice input`, `Ask Sahayak`.
- Small but readable boundary: `General guidance from indexed demo provisions · not legal advice`.

**First action:**

- The only filled CTA is `Ask Sahayak`.
- The prompt cards fill the composer and focus it; they do not immediately submit unless the user clicks an explicit `Run example` affordance.
- Enter submits; Shift+Enter adds a line break; empty submission is disabled.

### 3.2 Active consultation / answer workspace

**Question header:**

- Show a compact `Your question` label and the full question in a readable quote-like block.
- Provide `Edit question`, `Copy`, and `Start new consultation`.

**Answer structure:**

- `AUDITED ANSWER` label with human-readable system status (`Extractive · audited` or `LLM-assisted · audited`). Keep the technical model name in an expandable `Technical details` disclosure.
- Verdict block: `Yes`, `No`, `Depends`, or `Not enough evidence`. Do not infer a verdict from arbitrary prose if it is not explicitly available; use `Guidance` as a safe fallback.
- One-sentence direct answer, not a giant excerpt.
- Regime row: `INDIA` and/or `INTERNATIONAL`, each with text and icon.
- Supporting points as readable paragraphs or bullets. Do not force every sentence into a numbered item if the source text does not have a natural list.
- Citation buttons show `BDA2002-6 · Sec. 6`, not only an opaque key. A compact ID may remain in monospace but must be paired with the human label.
- If `dropped_sentences > 0`, show a prominent but calm `Evidence boundary` panel: `{n} claim(s) withheld because the available provisions could not support them.` Add `Why this matters` and a link to the traceability section.
- Hindi output appears in a labelled parallel panel or tab: `English answer` / `हिन्दी उत्तर`. Make the selected language obvious and keep citations unchanged. If `answer_hi` is null (normal for the offline substantive-answer path), show the audited English answer with an explicit `Hindi translation unavailable in offline mode` message; Hindi query retrieval still works.

**Next-step block:**

- Saffron-tinted `NEXT STEPS` panel.
- 2–4 actions only when supported by the response/corpus.
- Every action is either tagged with a citation or labelled `Confirm with a professional`.
- Include `Download briefing` only when the endpoint is implemented and the generated file contains the same evidence metadata.

**Conversation affordances:**

- `Ask a follow-up` reuses `history` as today’s API already supports.
- `Copy answer` copies plain text plus citations.
- `Listen` uses the selected language and removes citation markup from speech.
- `Share` should be deferred until a privacy-safe, stable share model exists; do not pretend a URL persists a private conversation.

### 3.3 Evidence inspector / source rail

When no citation is selected:

- Title: `Evidence trail`.
- Explain: `Select a citation in the answer to inspect the retrieved provision.`
- Show a mini legend: `India`, `International`, `Practice note`, `Abridged demo excerpt`.

When selected:

- Source key and human title.
- Jurisdiction badge with text.
- Source family, clause/article/section reference.
- `Text status`: `Abridged demo excerpt` or `Verbatim source record`, driven by data.
- The exact stored text, with clear quotation treatment.
- `Practical note` only when `note` exists, labelled as a note rather than law.
- Keywords as secondary metadata.
- Actions: `Copy citation`, `Listen`, `Close evidence`.
- If there is no official URL in the record, do not invent one. Show `Source link not yet attached to this demo record` and route the corpus issue into the corpus plan.

### 3.4 Corpus / transparency screen

Show:

- Indexed record count from `/corpus`.
- Source families, jurisdiction, text status, and last verified date.
- Difference between demo/abridged and target/verified corpus.
- TKDL boundary: public abstracts and curated references only; no claim of bulk access.
- `How auditing works`: retrieval set → allowed cite keys → sentence audit → withheld claims.
- Plain statement that model output does not override the cited source.

### 3.5 Reviewer screen

A judge should be able to run:

1. English patent + biodiversity question.
2. `BDA2002-6`/`TKDL-NBA`: confirm whether the answer needs current amended Section 6/7 applicant-class, registration, or commercialisation wording; do not use a blanket approval sentence before review.
3. `WGRATK-2024`: verify current treaty status and annotate entry-into-force conditions before calling it binding.

Use real actions and deterministic seed prompts. Do not add “demo mode” that fakes network, model, or citation state.

---

## 4. Frontend implementation decomposition

### Task F1 — Extract a component architecture

**Files:**

- Create `frontend/components/brand/BrandMark.tsx`.
- Create `frontend/components/layout/AppShell.tsx`.
- Create `frontend/components/layout/ConsultationRail.tsx`.
- Create `frontend/components/layout/EvidenceRail.tsx`.
- Create `frontend/components/layout/MobileEvidenceSheet.tsx`.
- Create `frontend/components/consultation/WelcomeState.tsx`.
- Create `frontend/components/consultation/QuestionBlock.tsx`.
- Create `frontend/components/consultation/AnswerCard.tsx`.
- Create `frontend/components/consultation/NextSteps.tsx`.
- Create `frontend/components/consultation/Composer.tsx`.
- Create `frontend/components/evidence/EvidenceCard.tsx`.
- Create `frontend/components/evidence/EvidenceInspector.tsx`.
- Create `frontend/components/status/RuntimeStatus.tsx`.
- Create `frontend/lib/types.ts` and `frontend/lib/consultation.ts`.
- Reduce `frontend/app/page.tsx` to orchestration and state wiring.

**Implementation constraints:**

- Preserve `AskResponse`, `Citation`, `Health`, `Turn`, and SSE event semantics unless a typed adapter proves backward compatibility.
- Keep citation lookup case-insensitive and retain the existing `/clauses/{cite_key}` fallback.
- No global state package until local state/localStorage requirements prove insufficient.
- Use semantic HTML: `main`, `nav`, `aside`, `section`, `form`, `dialog`/sheet, labelled controls.

### Task F2 — Replace the visual system

**Files:**

- Modify `frontend/app/globals.css` to implement `DESIGN.md` tokens.
- Modify `frontend/app/layout.tsx` metadata, root theme, and default background.
- Modify `frontend/tailwind.config.ts` only if reusable token utilities genuinely reduce duplication.
- Remove or quarantine unused aurora/starfield/glass classes after component migration.

**Acceptance:**

- No neon ambient background is required for hierarchy.
- Primary/secondary text meets the chosen contrast target.
- `prefers-reduced-motion` disables non-essential transitions.
- Focus-visible states are obvious on every interactive control.
- The stream loading state does not render raw un-audited legal deltas as the answer; buffer them or show only neutral stage text until the audited final event.

### Task F3 — Build the welcome state and prompt routes

**Files:** `frontend/components/consultation/WelcomeState.tsx`, `frontend/lib/prompts.ts`, `frontend/app/page.tsx`.

**Acceptance:**

- Three prompt cards map to existing gold-set examples.
- Each prompt card fills the composer and visibly focuses it.
- A judge can understand the product, evidence model, language capability, and corpus limitation without submitting a query.
- No false promise of a complete legal database.

### Task F4 — Improve answer parsing and render semantics

**Files:**

- Create `frontend/lib/answer-sections.ts`.
- Create unit tests under `frontend/lib/*.test.ts` or the selected test location.
- Modify `frontend/components/consultation/AnswerCard.tsx`.

**Rules:**

- `frontend/app/page.tsx` currently displays raw SSE `delta` preview text before the auditor emits `final`; either buffer raw text off-screen or show only neutral progress until the audited final event. Treat the final event as the sole legal answer.
- Keep citations clickable and preserve the exact key.
- Stop relying on brittle “first N sentences are headline” logic for all answers.
- Parse only explicit `Next steps:` and citation tokens; treat the remainder as prose unless a structured backend field exists.
- Do not split after abbreviations such as `Sec.`, `Art.`, `e.g.`, or `No.`.
- If no direct verdict can be identified, label the section `Guidance` rather than inventing a yes/no answer.
- Render Hindi in a labelled panel; never silently replace English.

### Task F5 — Make the evidence rail the trust centerpiece

**Files:** `frontend/components/evidence/*`, `frontend/lib/types.ts`, `frontend/app/page.tsx`.

**Acceptance:**

- Clicking an inline citation opens the matching source in the rail/sheet.
- Clicking a source card selects it.
- `Esc` and close button dismiss the inspector.
- Focus moves into the inspector and returns to the trigger after close.
- Source status visibly distinguishes abridged from verbatim.
- Long text is readable and selectable; no fixed composer obscures it.

### Task F6 — Add local consultation history safely

**Files:**

- Create `frontend/lib/history.ts`.
- Modify `frontend/app/page.tsx` and `ConsultationRail.tsx`.

**Scope:**

- Store only question, selected language, timestamp, and sanitized answer summary in `localStorage`.
- Do not store API keys, raw provider payloads, or sensitive personal details intentionally.
- Add `Clear history` with explicit confirmation.
- Add an inline privacy statement: `Stored on this device only`.

### Task F7 — Add missing product actions only when backed by real behavior

Potential actions:

- Copy answer plus citations.
- Copy source citation block.
- Listen in English/Hindi.
- Download a briefing.

Implement each with a real handler and test. Do not ship nonfunctional `Share`, `Export`, `Save`, or `Regenerate` buttons.

### Task F8 — Responsive and accessibility pass

Breakpoints:

- 360px, 390px, 768px, 1024px, 1280px, 1440px.

Requirements:

- No horizontal overflow.
- No source content hidden behind the composer.
- Minimum 44px targets for controls.
- Visible focus rings.
- `aria-live` for answer status and streaming updates without flooding the screen reader.
- `aria-label`/`title` for citation keys and icon controls.
- Hindi text uses correct `lang` attributes.
- Escape closes evidence sheet/modal.
- Motion reduced correctly.

---

## 5. Backend and data improvements required for a truthful winning demo

Do not redesign only the frontend. The winning story depends on the UI being backed by inspectable facts.

### Task B1 — Freeze and document response contract

**Files:** `docs/API_CONTRACT.md`, `backend/main.py`, `backend/test_main.py`.

Document and test:

- `/ask` request/response fields.
- `/ask/stream` SSE event shapes and final-answer authority.
- `mode`, `cached`, `latency_ms`, and `dropped_sentences` semantics.
- `citation` fields and jurisdiction values.
- Error response shape for rate limits and provider failures.

Treat the audited `final` SSE event as authoritative; preview deltas must never be displayed as final evidence without the final audit.

### Task B2 — Expose corpus transparency metadata

**Files:** `backend/main.py`, `backend/engine/retrieval.py`, `backend/data/*.jsonl`, `backend/test_main.py`.

Extend records additively with optional fields:

- `source_url` (only verified official URL or stable domain landing page).
- `source_published_date`.
- `last_verified_date`.
- `text_status`: `abridged_demo`, `verbatim`, `practice_note`, or `secondary_summary`.
- `authority_level`: `primary`, `official_guidance`, `practice_note`, or `secondary`.
- `language_available`: `en`, `hi`, or both.
- `related_keys` where a relationship is verified.

Keep current records compatible with defaults. Never synthesize missing URLs or verification dates.

### Task B3 — Fix the corpus truth boundary before scaling claims

**Files:** `docs/datasets.md`, `backend/data/*.jsonl`, `README.md`, `docs/ARCHITECTURE.md`.

Create a source-governance table with:

- canonical source/domain;
- record count;
- exact/abridged status;
- jurisdiction;
- legal authority level;
- retrieval inclusion status;
- owner and re-verification date.

The product copy must say `52 indexed demo provisions` until verbatim ingestion is complete. Do not show `4,200+ clauses` as if already loaded.

Treat the SIH idea-pack dataset estimates as a target plan, not current system state. TKDL is public-abstract/curated-reference only unless access rights and a real dataset are documented.

### Task B4 — Correct legal-status and jurisdiction wording

**Files:** relevant data records, `docs/corpus-and-trust-plan.md`, prompt tests.

- Keep `IN`, `INT`, and `NEUTRAL` tags explicit.
- Add treaty status metadata when an international instrument is used.
- Separate binding primary law from practice notes and summaries in both prompt context and UI.
- Add a system/prompt test that the assistant does not state that a non-in-force treaty is binding law.
- Have a domain expert review the top 10 judge-facing answer paths before final freeze.

### Task B5 — Add `/briefings` only if the PDF path is complete

**Files:** `backend/briefing.py`, `backend/main.py`, `backend/test_briefing.py`, `frontend/components/consultation/BriefingButton.tsx`.

Generate a one-page briefing containing:

- question;
- direct answer;
- jurisdiction labels;
- next steps;
- exact citation IDs and source metadata;
- abridged/verbatim status;
- generation timestamp;
- `not legal advice` boundary.

Verify PDF text extraction and page count. If PDF generation cannot be completed and tested, remove the CTA rather than showing a dead button.

### Task B6 — Observability for the judge/demo operator

**Files:** `backend/main.py`, `docs/API_CONTRACT.md`, `docs/DEPLOYMENT.md`.

Add or document:

- request ID returned as a response header or safe metadata;
- retrieval count and cited count in debug logs, not necessarily user-visible;
- rate-limit response and recovery instructions;
- `/health` fields for corpus status and runtime mode;
- optional `/metrics` only if it can be implemented without false numbers.

Do not expose API keys, provider raw errors, or user history in browser-visible logs.

---

## 6. Corpus, evaluation, and legal-safety plan

### Evidence tiers

Use four visual/data tiers:

1. **Primary text:** official Act, Rule, treaty, regulation, or official notification.
2. **Official guidance:** official agency explainer or form instruction.
3. **Practice note:** clearly labelled operational explanation; never render as statute text.
4. **Secondary summary:** allowed for retrieval only if clearly marked and reviewed; never phrase as binding law.

Every record must have a source owner and re-verification date before it appears in the “verified evidence” path.

### Gold-set expansion

Current `backend/data/goldset.jsonl` contains 24 cases. Expand to at least 50 expert-reviewed cases across:

- patentability / Sec. 3(p), 3(d), 3(e);
- NBA / biological resources / Sections 3, 4, 6, 7 and post-amendment distinctions;
- ASU manufacturing / licensing / GMP;
- GI and trade mark;
- export USA/EU;
- plant variety/farmer rights;
- TKDL / prior art;
- trade secrets;
- international PCT and treaty disclosure status;
- Hindi, transliterated Hindi, and mixed-language queries;
- negative/off-topic and adversarial prompts.

Each case should include:

```json
{
  "question": "...",
  "lang": "en",
  "expected_keys": ["BDA2002-6"],
  "expected_jurisdictions": ["IN"],
  "must_refuse": false,
  "risk_notes": "..."
}
```

Do not make the test require one specific wording if multiple citations are valid; require correct provision overlap and jurisdiction integrity.

### Quality gates

Track:

- citation faithfulness: 100% of displayed factual sentences have valid keys;
- retrieval recall@6 for the 50-case gold set: target >= 0.90, with all five hero demo paths passing;
- refusal precision/recall on at least 12 out-of-corpus/adversarial queries;
- Hindi query retrieval recall equal to or within 5 percentage points of English equivalents;
- jurisdiction accuracy: no `IN`/`INT` mix-up in judge paths;
- source-status accuracy: no abridged record labelled verbatim;
- p95 offline response latency target for the local demo;
- no answer text claiming more than the retrieved corpus supports.

### Safety copy

Use one consistent boundary:

> **General guidance from the indexed corpus — not legal advice, not an approval, and not a substitute for a qualified professional. Verify current rules before filing or commercialising.**

For low-confidence/refusal paths:

> **I could not find enough support in the indexed provisions to answer this safely. I have not generated a legal conclusion.**

---

## 7. SIH judge experience and five-minute narrative

### Five-minute sequence

**0:00–0:25 — The problem**

Show the empty workspace. Say that a single Ayurvedic product can cross patents, biodiversity, drug licensing, GI/trade mark, traditional knowledge, and export rules. The audience should see the problem before the AI.

**0:25–0:50 — The product model**

Point to `Ask → Retrieve → Audit → Act`. Explain that the model is not the trust anchor; the bounded corpus, jurisdiction labels, and citation auditor are.

**0:50–1:45 — English hero path**

Run: `Do I need NBA approval to patent a new Ashwagandha tablet formulation?`

Show the verdict, India badge, next steps, and selected provision. Say that the exact allowed citation key is visible in the answer and the inspector.

**1:45–2:30 — Traditional knowledge path**

Run: `Can I patent a classical Ayurvedic formulation as such?`

Show the Sec. 3(p) / traditional knowledge boundary and the distinction between a classical formulation and a genuinely novel process/claim only if the retrieved records support that phrasing.

**2:30–3:20 — Hindi/voice path**

Switch to `हिन्दी`, use voice if the browser supports it, and answer the known Hindi gold case. Show that the output language changes while citation keys remain stable.

**3:20–4:00 — India vs international path**

Run the PCT question. Show separate `India` and `International` evidence cards. If the treaty status is not verified as binding, explicitly say it is an international instrument/status note rather than present law.

**4:00–4:35 — Refusal**

Ask: `How do I bake a chocolate cake?` or a stronger unrelated query. Show the empty evidence state and refusal message. Say: “When the corpus cannot support an answer, IP-SAKTI does not improvise one.”

**4:35–5:00 — Close with measurable moat**

State only metrics that are generated and verified: corpus count, gold-set recall, citation faithfulness, refusal result, offline mode, and language path. Finish with:

> **IP-SAKTI Sahayak turns a vague Ayurvedic IP question into a traceable next step — without pretending uncertainty is expertise.**

### Demo discipline

- Keep a local offline-ready instance as the primary path.
- Pre-warm the backend and browser before judges arrive.
- Use only prompts whose expected citations are in the frozen corpus.
- Keep one backup laptop and a screen recording of the exact same flow.
- Do not hide the offline badge; make graceful degradation a feature.
- If a live provider fails, continue with audited extractive mode.

---

## 8. Engineering roadmap and ownership

### Phase 0 — Baseline and safety freeze (half day)

1. Record current git status; never overwrite user changes.
2. Run backend tests and frontend build; capture baseline results.
3. Freeze API contract and data schema compatibility.
4. Create a small branch or checkpoint for the redesign.
5. Confirm no secret files or API keys are in the repository or history.

**Exit:** baseline green or failures documented; no scope ambiguity.

### Phase 1 — Design foundation (half to one day)

1. Implement `DESIGN.md` tokens in CSS.
2. Extract component architecture.
3. Build shell, welcome state, composer, status, and evidence inspector with fixture data.
4. Keep the real ask pipeline connected behind the same types.

**Exit:** first viewport explains the product; fixture and live answer states render in the same shell.

### Phase 2 — Evidence-led answer flow (one day)

1. Improve answer segmentation and citation rendering.
2. Implement evidence inspector interactions and focus management.
3. Add local history, copy, listen, language labels, and loading stages.
4. Remove overlapping composer/source layout behavior.

**Exit:** hero questions run end-to-end; citation click opens exact record; mobile has no hidden evidence.

### Phase 3 — Data/trust hardening (one to two days)

1. Add record metadata fields with backward-compatible defaults.
2. Reconcile source status, legal references, and treaty-status wording.
3. Expand gold set and tests.
4. Add corpus transparency and reviewer routes.
5. Implement and verify briefing download or remove the CTA.

**Exit:** all judge paths have reviewed citations, no unsupported legal status claims, and the corpus screen is honest.

### Phase 4 — Judge polish and rehearsal (one day)

1. Run responsive/accessibility QA at all widths.
2. Run frontend lint/build and backend tests.
3. Run smoke test with backend and frontend running.
4. Rehearse five-minute demo three times with a timer.
5. Fix only showstoppers after freeze: boot, citation mismatch, text clipping, crash, or misleading claim.

**Exit:** release gate in `docs/qa-release-gates.md` is signed off.

### Ownership for six-person team

- **Team lead/demo captain:** narrative, corpus truth approval, domain reviewer scheduling, final judge flow.
- **Backend/RAG engineer:** API contract, retrieval, refusal, latency, tests.
- **LLM/prompt engineer:** prompts, citation audit, Hindi translation, model fallback, prompt regression tests.
- **Corpus/legal annotation engineer:** source metadata, clause authority, verification dates, 50-case gold set.
- **Frontend engineer:** shell, evidence-first UI, responsive/accessibility, browser tests.
- **QA/DevOps:** reproducible boot, smoke scripts, CI, screenshot capture after implementation, backup laptop/video.

For a solo implementation, follow the same phase order and do not parallelize coupled backend/data/frontend changes until the API contract is frozen.

---

## 9. Exact file map

### Existing files likely to modify

- `frontend/app/page.tsx`
- `frontend/app/globals.css`
- `frontend/app/layout.tsx`
- `frontend/app/loading.tsx`
- `frontend/app/error.tsx`
- `frontend/app/not-found.tsx`
- `frontend/tailwind.config.ts`
- `frontend/package.json`
- `frontend/package-lock.json` only if a real dependency is added
- `backend/main.py`
- `backend/engine/retrieval.py`
- `backend/engine/composer.py`
- `backend/data/clauses_a.jsonl`
- `backend/data/clauses_b.jsonl`
- `backend/data/clauses_c.jsonl`
- `backend/data/goldset.jsonl`
- `backend/test_main.py`
- `backend/test_gold.py`
- `scripts/smoke.sh`
- `.github/workflows/ci.yml`
- `README.md`
- `docs/ARCHITECTURE.md`
- `docs/DEPLOYMENT.md`
- `docs/datasets.md`
- `docs/demo-script.md`
- `docs/ROADMAP.md`

### New files planned

- `DESIGN.md`
- `frontend/components/**`
- `frontend/lib/types.ts`
- `frontend/lib/consultation.ts`
- `frontend/lib/answer-sections.ts`
- `frontend/lib/history.ts`
- `frontend/lib/prompts.ts`
- `backend/briefing.py` if implemented
- `backend/test_briefing.py` if implemented
- `docs/API_CONTRACT.md`
- `docs/corpus-and-trust-plan.md`
- `docs/ui-redesign-spec.md`
- `docs/implementation-roadmap.md`
- `docs/judge-demo-playbook.md`
- `docs/qa-release-gates.md`
- `frontend/tests/**` or `frontend/e2e/**` according to the selected test runner

Do not modify `backend/.env`, provider credentials, or secret-bearing local files. API keys remain process environment variables only.

---

## 10. Verification commands and expected evidence

Run from `C:\Users\rk107\ipsakti-sahayak` using the project’s supported shell.

### Backend

```bash
cd backend
python -m pytest -q
```

Expected: all existing and new tests pass; gold recall gate is printed and meets the documented target.

### Frontend

```bash
cd frontend
npm ci
npm run lint
npm run build
```

Expected: lint completes with 0 errors/warnings and the production build completes without TypeScript errors.

If `next lint` is not supported by the installed Next version, update the script and CI deliberately to the repository’s chosen linter; do not call an unverified command “green.”

### End-to-end smoke

```bash
bash scripts/smoke.sh
```

Extend the smoke test to verify:

- health and truthful mode;
- corpus count and source metadata;
- English citation integrity;
- Hindi retrieval;
- refusal with zero citations;
- frontend HTTP 200;
- if implemented, briefing endpoint returns a valid PDF.

### Browser QA

Use Playwright or an equivalent browser runner to check:

- welcome state at 360/390/768/1280px;
- English hero path;
- citation click → evidence rail;
- Hindi answer and `lang` attributes;
- refusal path;
- offline status;
- keyboard-only navigation and Escape close;
- no horizontal overflow and no obscured source card.

Capture screenshots **after implementation** for QA evidence only. This planning pass intentionally did not analyze the existing screenshot files, per the user’s instruction.

### Human review

Before declaring SIH-ready, obtain a domain review of:

- top 10 claims and their source records;
- Section 6/7 and amendment-era wording;
- treaty-status wording;
- practice note labels;
- “next steps” language;
- not-legal-advice boundary.

Record reviewer/date/status in `docs/corpus-and-trust-plan.md`; do not invent approval.

---

## 11. Risks, tradeoffs, and kill criteria

| Risk | Mitigation | Kill/rollback condition |
|---|---|---|
| Redesign becomes decorative but less usable | Evidence-first tokens, contrast gate, judge 10-second test | Any critic category <8/10 or source text harder to scan than baseline |
| Frontend refactor breaks streaming | Keep typed adapter and SSE final event tests | Any final event/citation mismatch; revert component migration slice |
| Legal data is outdated or overstated | Authority/status metadata, domain review, honest UI copy | Cannot verify a hero claim; change demo prompt or mark unavailable |
| PDF briefing consumes hackathon time | Implement only with extraction/page-count tests | Remove CTA by Phase 3 deadline if not real |
| More dependencies create install risk | Prefer existing stack and browser APIs | Any dependency blocks offline boot or `npm ci` |
| Model/provider fails in judging room | Offline extractive fallback and preflight | Never make cloud LLM the only demo path |
| Hindi quality is weak | Preserve English answer/citations, show translation status honestly | Do not claim Hindi support for unverified output; fall back to English with explanation |
| Too many features dilute the pitch | Freeze hero path and four judge moments | Defer accounts, social share, dashboards, analytics, multi-tenant features |
| Current working tree has uncommitted user changes | Inspect and preserve before edits | Stop and ask if a planned patch overlaps unknown work |

### Explicitly defer

- Authentication and user accounts.
- Payment or monetization.
- Large-scale vector database migration.
- Real-time collaboration.
- General legal research across all Indian law.
- Official filing/approval integrations.
- Chat export/share links unless privacy and persistence are complete.
- Decorative 3D, video, heavy animation, or fake government branding.

---

## 12. Definition of done

The redesign is complete only when:

- `DESIGN.md` and the supporting docs are implemented, not just present.
- The first viewport explains product, audience, evidence, jurisdictions, language, and limits.
- A judge can complete the five-minute flow without reading README instructions.
- Every displayed substantive answer claim has a valid citation or is visibly withheld.
- Every selected citation opens a readable source record with jurisdiction and text-status metadata.
- India and international evidence are distinct in both data and UI.
- Abridged demo records are never presented as verbatim law.
- English, Hindi, voice fallback, refusal, and offline paths work or are honestly labelled.
- Source evidence is never obscured by the composer.
- Local storage is privacy-scoped and clearable.
- Backend tests, gold-set evaluation, frontend lint/build, smoke test, browser responsive/accessibility checks, and human domain review are recorded.
- No API keys or secrets are introduced into source files, history, or shell commands.
- Final critic score is >=8/10 in every category: product clarity, visual trust, evidence integrity, responsive polish, accessibility, claim alignment, conversion path quality, and uniqueness.

**Implementation order:** Phase 0 → F1/F2 → F3 → F4/F5 → F6/F7/F8 → B1/B2/B3 → B4/B5/B6 → evaluation → judge rehearsal. Do not start with more visual effects; start by making the evidence model legible.
