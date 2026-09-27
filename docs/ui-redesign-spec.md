# UI Redesign Specification — IP-SAKTI Sahayak

This document turns `DESIGN.md` into a screen-level implementation brief. It is intentionally concrete enough for a frontend engineer to build without inventing hierarchy, labels, or trust behavior.

## Product personality

**Evidence Desk, not chatbot theatre.** The product should feel calm, useful, and reviewable in a government/academic/hackathon setting. Use a warm paper workspace, deep forest navigation, saffron for actions, indigo for international context, and typography that keeps long legal text readable.

The distinctive visual signature is **a living leaf held by a legal bracket**. Use a small inline SVG mark and a restrained line motif. Do not use emojis, generic AI sparkles, stock photos, fake official seals, or large ambient gradients.

## Global shell

### Desktop

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ top bar: mark · status · language · About evidence                           │
├───────────────┬──────────────────────────────────────┬──────────────────────┤
│ consultation  │ active question / answer / actions  │ evidence inspector   │
│ rail 224px    │ flexible reading column              │ 360px                │
│               │ composer in normal flow              │                      │
└───────────────┴──────────────────────────────────────┴──────────────────────┘
```

### Tablet

```text
┌─────────────────────────────────────────────┐
│ top bar + new consultation                   │
├─────────────────────────────────────────────┤
│ answer workspace                             │
│ evidence opens as drawer                    │
└─────────────────────────────────────────────┘
```

### Mobile

```text
┌─────────────────────────────┐
│ mark · language · menu       │
├─────────────────────────────┤
│ question / answer           │
│ next steps                  │
│ evidence cards/sheet        │
│ composer                    │
└─────────────────────────────┘
```

The composer is never fixed over evidence content. If it is sticky on desktop, reserve its height in the shell and keep source text scrollable above it.

## First viewport

### Copy

- Eyebrow: `SIH26045 · AYUSH IP & regulatory guidance`
- Heading: `Protect the idea before you scale the product.`
- Supporting copy: `Ask about patents, biodiversity, licensing, traditional knowledge, GI, trade marks, or exports. Get a direct answer with the provision in view.`
- Method labels: `01 Ask` · `02 Retrieve` · `03 Audit` · `04 Act`
- Corpus status: `52 indexed demo provisions` until current data proves otherwise.
- Safety: `General guidance from the indexed corpus — not legal advice.`

### Prompt cards

Each card has a topic label, short example, and small text action `Use example`.

1. **Patent + biodiversity**
   - `Do I need NBA approval to patent a new Ashwagandha tablet formulation?`
2. **Traditional knowledge**
   - `Can I patent a classical Ayurvedic formulation as such?`
3. **International filing**
   - `What must I disclose when filing this patent abroad via PCT?`

Clicking a card fills the input and focuses it; it does not silently submit.

### Trust strip

Three items with icon + label + one-line explanation:

- `Cited by design` — every displayed legal claim must resolve to a retrieved key.
- `Jurisdiction-aware` — India and international instruments are labelled separately.
- `Offline-ready` — the audited extractive fallback works without a cloud model.

## Consultation state

### Question block

- Label: `YOUR QUESTION`
- Question text at 18–20px desktop, 16–18px mobile.
- Actions: `Edit`, `Copy`, `New consultation`.
- Do not repeat the entire prompt in a giant dark bubble; make it an anchored case header.

### Answer header

- Label: `AUDITED ANSWER`
- Runtime chip: `Extractive · audited`, `LLM-assisted · audited`, or `Not enough evidence`.
- Technical disclosure: `Technical details` → model, latency, cache state, retrieval count.
- Do not make a provider model name the primary trust signal.

### Answer body

1. Verdict line with optional badge: `Yes`, `No`, `Depends`, `Guidance`.
2. Direct answer in 18px readable text.
3. Regime row with text labels: `INDIA`, `INTERNATIONAL`, or `BOTH`.
4. Supporting points in natural paragraphs. Use numbering only for actual steps/points.
5. Inline citations as buttons: `BDA2002-6 · Sec. 6` or a shorter key with accessible full name.
6. `Evidence boundary` if claims were withheld.
7. `NEXT STEPS` checklist.
8. Boundary/footer.

### Withheld-claim panel

Copy:

> **Evidence boundary**  
> `{n} claim(s) withheld because the indexed provisions could not support them. This is intentional: the assistant does not fill gaps with guesses.`

Style: pale saffron background, dark ink, warning icon, no alarmist red unless the backend reports a genuine error.

### Loading stages

Replace generic skeleton-only loading with an `aria-live="polite"` stage line:

- `Finding relevant provisions…`
- `Separating India and international sources…`
- `Auditing citations…`
- `Preparing the answer…`

A subtle line skeleton can remain beneath it but must not be the only cue.

## Evidence inspector

### Empty inspector

- Heading: `Evidence trail`
- Body: `Select a citation in the answer to inspect the retrieved provision.`
- Legend:
  - `India` — national Act/rule/guidance
  - `International` — treaty or foreign regime
  - `Practice note` — operational context, not statutory text
  - `Abridged demo excerpt` — shortened record, not full law

### Selected inspector

Top-to-bottom:

1. `BDA2002-6` in monospace.
2. `India` badge.
3. `Biological Diversity Act, 2002 · Section 6`.
4. Human title.
5. `Abridged demo excerpt` status if `abridged === true`.
6. Exact text in a quote block.
7. `Practical note` with separate styling if `note` exists.
8. Keywords.
9. Actions: `Copy citation`, `Listen`, `Close evidence`.
10. Source link only if a verified URL exists. Otherwise say `Source link not attached to this demo record`.

Never label `c.text` “Full statutory text” when `abridged` is true.

## Composer

- Field label: `Describe the product, ingredient, process, or market.`
- English placeholder: `Example: I developed a Brahmi extract for export. What should I check before filing?`
- Hindi placeholder: `उदाहरण: मैंने निर्यात के लिए ब्राह्मी अर्क विकसित किया है। फाइल करने से पहले क्या जाँच करूँ?`
- Language segmented control: `English` / `हिन्दी`.
- Voice button: visible label `Voice input`; status changes to `Listening…` and has a stop action.
- Submit: `Ask Sahayak`.
- Helper: `Enter to send · Shift+Enter for a new line`.
- Boundary: `General guidance from indexed demo provisions · not legal advice`.

Use a focus ring with `--focus`, never only a subtle border glow.

## Navigation rail

- Brand mark and product name.
- Filled button: `+ New consultation`.
- Optional history list: case-style summaries such as `Ashwagandha patent`, `PCT disclosure`, `GI registration`.
- Section `What we cover`: `Patents`, `Biodiversity`, `ASU licensing`, `GI & trade marks`, `Traditional knowledge`, `Export pathways`.
- Links: `Corpus & sources`, `How auditing works`, `Reviewer guide`.
- Footer: `Stored on this device only` if local history is enabled.

## Responsive rules

- At 1024px, hide the left rail and show its essential actions in the top bar.
- At 768px, evidence becomes a drawer with an overlay and a focus trap.
- At 480px, stack language and voice controls; submit remains full-width or a clearly labelled 44px button.
- Keep primary answer text at 15px or larger.
- Ensure source text can be selected and copied.
- Ensure `scroll-margin-top`/`scroll-margin-bottom` prevents citation targets from hiding under header/composer.

## Accessibility rules

- Use `button`, not clickable `div`, for citations/cards that act.
- Every citation button has an accessible name containing the human source title or clause reference.
- `aria-current` or `aria-pressed` identifies selected language.
- Dialog/sheet has `role="dialog"`, `aria-modal="true"`, title, close button, Escape close, and focus return.
- The answer region has a stable `aria-live` status but does not re-read every token of a stream.
- All color semantics have text labels.
- Test keyboard path: header → prompt cards → composer → send → answer citations → evidence close.
- Test at 200% browser zoom and a narrow viewport.

## Content and trust rules

- Do not use a legal conclusion when the backend returns no supporting citation.
- Do not silently translate or remove citations.
- Clearly label LLM-assisted, extractive, cached, and refused states.
- If Hindi translation fails, keep the English audited answer and say `Hindi translation unavailable for this response`; do not display a blank panel.
- If the backend is unavailable, retain the typed question and show recovery actions.
- If corpus records are abridged, show that status wherever users might mistake them for full law.
