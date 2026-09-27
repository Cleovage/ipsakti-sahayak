# Corpus and Trust Plan — IP-SAKTI Sahayak

## Purpose

The interface can only win trust if the corpus and claim boundaries are as clear as the visual design. This document defines what the product may say, how a record is classified, and what must be verified before a judge-facing path is frozen.

## Current truth boundary

The repository currently describes a 52-clause demo corpus, with records marked `abridged` in the data model. The product must say `52 indexed demo provisions` or equivalent. It must not imply that the full target corpus described in the SIH idea pack has already been ingested.

The target scale in the supplied SIH PDF is a plan, not current system state. The UI and README should distinguish:

- **Now:** indexed local demo records and their current metadata.
- **Next:** verbatim official source ingestion and a larger gold set.
- **Later:** scale-up, dense retrieval, broader multilingual coverage.

## Evidence tiers

| Tier | Meaning | UI label | Allowed wording |
|---|---|---|---|
| Primary | Official Act, Rule, treaty, regulation, or notification text | `Primary source` | Can describe the text, subject to status/date |
| Official guidance | Official agency explainer, form guide, or portal instruction | `Official guidance` | Must say guidance/instruction, not statute |
| Practice note | Reviewed operational explanation | `Practice note` | Must not be rendered as quoted law |
| Secondary summary | Non-primary summary used for discovery/context | `Secondary summary` | Must be labelled; do not use as sole support for high-risk legal conclusion |

Suggested record additions:

```json
{
  "source_url": "https://verified.example.gov/landing",
  "source_published_date": "YYYY-MM-DD",
  "last_verified_date": "YYYY-MM-DD",
  "text_status": "abridged_demo",
  "authority_level": "primary",
  "language_available": ["en"],
  "status_note": "...",
  "related_keys": ["..."]
}
```

Defaults for old records must be explicit and conservative. If a value is unknown, use `unknown` or omit it in a way that the UI renders honestly; never infer a URL or verification date.

## Jurisdiction policy

- `IN`: Indian national/state regime, agency, Act, Rule, or Indian official guidance.
- `INT`: treaty, WIPO/WTO/CBD instrument, or foreign export regime.
- `NEUTRAL`: procedural/product context that is not itself a jurisdictional rule.

Every answer and evidence inspector view must show the jurisdiction in text. The backend must not merge `IN` and `INT` into one undifferentiated citation group.

## Treaty/status policy

A treaty or international instrument may be discussed only with its status represented in the corpus. If the status is unknown or not in force, the answer must not phrase it as current binding law. Add a `status_note` and test the wording for the PCT/GRATK hero path.

## Source-governance workflow

1. Start from a verified official domain or supplied source artifact.
2. Capture exact title, section/article/rule, publication/status date, and retrieval date.
3. Decide whether the stored text is verbatim, abridged, a practice note, or a secondary summary.
4. Assign jurisdiction and authority level.
5. Add keywords for retrieval and a human-readable title for the evidence rail.
6. Have a second annotator review high-risk records.
7. Add or update a gold question only after the record is stable.
8. Re-run retrieval, citation, refusal, and jurisdiction tests.
9. Set the next re-verification date.

## High-risk records requiring special review

- `BDA2002-6` and `TKDL-NBA` currently encode a blanket prior-approval claim from the older Section 6 framing; treat the Ashwagandha hero prompt as blocked from legal-specific demo wording until current applicant-class/registration/commercialisation distinctions are verified. See the [NBA consolidated amended Act](http://nbaindia.org/uploaded/pdf/cleanBDACT.pdf), the [NBA amendment Act](http://www.nbaindia.org/uploaded/pdf/BDAct_2023.pdf), and the [PIB summary](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2247439) as research leads, not as automatic approval of a rewritten clause.
- `WGRATK-2024` currently needs a status note; WIPO's [treaty summary](https://www.wipo.int/en/web/treaties/ip/gratk/summary_gratk) and [Article 17 text](https://www.wipo.int/wipolex/en/text/593055) describe entry into force after 15 ratifications/accessions. Verify current party/effective status before any binding-law claim.
- Biodiversity Act Sections 3, 4, 6, 7 and the 2023/2024 amendment-era distinctions.
- Patent Act exclusions involving traditional knowledge, known substances, and aggregation.
- ASU drug classification/licensing/GMP.
- International treaty disclosure and effective-status wording.
- Any next step that names a form, approval, fee, deadline, or penalty.

## Gold-set target

Grow `backend/data/goldset.jsonl` from the current 24 cases to at least 50 expert-reviewed cases. Add fields:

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

Cover English, Hindi, transliterated Hindi, mixed-language, hero queries, multi-regime queries, ambiguous queries, and off-topic/adversarial prompts. A case passes when a correct expected citation is retrieved and jurisdiction constraints are respected; do not require one exact prose string.

## Product wording rules

Use:

- `Indexed demo provisions` rather than `complete legal database`.
- `Abridged demo excerpt` rather than `Full statutory text` when `abridged` is true.
- `Practice note` rather than `Statutory provision` for operational notes.
- `The indexed records indicate…` when evidence is limited.
- `Confirm current requirements with the responsible authority or qualified professional.`

Avoid:

- `Approved`, `official`, `guaranteed`, `legally correct`, or `compliant` unless those words are directly supported by a source and used in the correct context.
- Treating a model name as a quality certificate.
- Presenting a status dot as proof of source freshness.
- Hiding a refused or withheld claim to make the answer appear complete.

## Trust metrics to show only when measured

- Current indexed record count.
- Gold recall@6.
- Citation faithfulness rate.
- Refusal result on the reviewer prompt set.
- Hindi-vs-English retrieval comparison.
- Offline response latency.

Do not show a progress ring, percentage, or badge with a number unless a test or measurement produced it and the measurement date/scope is clear.
