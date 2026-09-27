# Judge Demo Playbook — IP-SAKTI Sahayak

## Objective

Deliver a five-minute, evidence-led demonstration of SIH26045. The judge should see the product solve a real Ayurveda IP question, inspect the supporting provision, switch language, distinguish India from international context, and refuse an unrelated query.

## Preflight

- Start the backend locally with the provider key absent first; confirm offline extractive mode works.
- Start the frontend and open the local URL.
- Run the smoke script.
- Run the exact five prompts once before judges arrive.
- Confirm the browser microphone permission was tested; keep typed fallback ready.
- Confirm the evidence inspector opens and closes with keyboard.
- Keep a second laptop or recording ready.
- Never expose secrets in a screen recording or browser console.

## Five-minute script

### 0:00–0:25 — Problem

Say:

> An Ayurvedic product can cross patents, biodiversity, drug licensing, traditional knowledge, trade marks, GI, and export rules. People do not need another generic chatbot; they need a traceable next step.

Show the first viewport and point to the four-part method: `Ask → Retrieve → Audit → Act`.

### 0:25–0:50 — Product and boundary

Say:

> IP-SAKTI Sahayak answers from a bounded indexed corpus. Every displayed legal claim must resolve to a retrieved provision. Indian and international sources stay labelled, and if the corpus cannot support an answer, the system refuses instead of guessing.

Point to the `indexed demo provisions` count and offline status. Do not call the demo corpus complete law.

### 0:50–1:45 — Patent + biodiversity

Run:

> Do I need NBA approval to patent a new Ashwagandha tablet formulation?

Show:

- direct answer/verdict;
- India jurisdiction label;
- next steps;
- inline `BDA2002-6` citation;
- evidence inspector with source status and exact stored text.

Say:

> The answer is not trusted because a model wrote it. The judge can follow the citation key into the retrieved evidence record. If the record is an abridged demo excerpt, we label that honestly.

### 1:45–2:30 — Traditional knowledge

Run:

> Can I patent a classical Ayurvedic formulation as such?

Show the traditional-knowledge/patent evidence path. Use only wording supported by the retrieved records. Explain that the product separates a classical formulation question from a novel process or claim; do not promise patentability.

### 2:30–3:20 — Hindi and voice

Switch to `हिन्दी`. Use the known Hindi prompt:

> क्या मुझे अश्वगंधा पेटेंट के लिए NBA की स्वीकृति चाहिए?

If voice is not available, type it and say:

> Voice is an accessibility path, not a dependency; the typed path is always available.

Show Hindi output, preserved citation keys, and the language label. If translation is unavailable in offline mode, state that plainly and show the audited English answer rather than a blank panel.

### 3:20–4:00 — International boundary

Run:

> What must I disclose when filing this patent abroad via PCT?

Show distinct international evidence. Say:

> National requirements and international instruments are not collapsed into one bucket. The status note is part of the evidence, and the system must not call a non-in-force instrument binding law.

### 4:00–4:35 — Refusal

Run:

> How do I bake a chocolate cake?

Show zero citations and the refusal/insufficient-evidence state.

Say:

> When the evidence is absent, the safest answer is a visible refusal. That is a product feature, not a failure.

### 4:35–5:00 — Close

Use measured values only:

> Today the local corpus has [actual count] indexed demo provisions. We evaluate retrieval against [actual gold count] questions, keep citations auditable, support English and Hindi paths, and remain usable without a cloud model. IP-SAKTI Sahayak turns a vague Ayurvedic IP question into a traceable next step without pretending uncertainty is expertise.

## Judge questions and safe answers

**“Is this legal advice?”**  
No. It is general guidance from an indexed corpus, with a clear disclaimer and a recommendation to verify current rules with the responsible authority or a qualified professional.

**“Why not just use ChatGPT?”**  
The moat is the bounded retrieval set, jurisdiction tags, citation audit, refusal path, and inspectable evidence record. A generic model is not allowed to become the source of truth here.

**“What happens without internet or API key?”**  
The local corpus and extractive composer still answer with citations; the runtime mode is shown honestly.

**“Is the corpus complete?”**  
No. The demo is explicitly bounded. The scale-up plan is to ingest and verify more official records, with source status and gold-set evaluation before claiming broader coverage.

**“Can you file an application or obtain NBA approval?”**  
No. The tool can provide a research/checklist starting point; it is not an official filing or approval portal.

**“How is Hindi handled?”**  
Queries have cross-language retrieval support and answers can be translated while citations remain exact. If translation is unavailable, the system keeps the audited English answer and tells the user.

**“What about TKDL?”**  
Use only the public/curated material the project is permitted to use. Do not claim bulk access. The corpus note documents this boundary.

## Backup paths

| Failure | Demo response |
|---|---|
| Cloud LLM unavailable | Continue in offline extractive mode and point to the status chip |
| Voice unavailable | Type the exact Hindi prompt |
| Backend slow | Explain the retrieval/audit stages; use cached/known prompts if the runtime reports cache truthfully |
| Citation click fails | Use the visible evidence card or restart the local session; treat as a release blocker afterward |
| Network dead | Use local stack; no external source fetch during the presentation |
| Unexpected question | Say it is outside the indexed corpus and show refusal; do not improvise a legal answer |

## Anti-overclaim checklist

- Do not say `100% accurate`; say `citation faithfulness target` only if measured.
- Do not say `government approved` or imply Ministry affiliation beyond the SIH problem context.
- Do not call an abridged record full law.
- Do not claim treaty effectiveness without verified metadata.
- Do not hide offline mode.
- Do not show a dead button or fabricated source link.
