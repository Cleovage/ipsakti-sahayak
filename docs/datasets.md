# Corpus and source governance — IP-SAKTI Sahayak

## Truth boundary

The repository currently ships a **52-record indexed demo corpus**. The records are spread across `backend/data/clauses_a.jsonl` (22), `clauses_b.jsonl` (20), and `clauses_c.jsonl` (10). All 52 records currently carry `abridged: true` and a note that they are summaries rather than verbatim statutory or treaty text.

This is a retrieval/demo corpus, not a complete or current statement of Indian or international law. The product must say **52 indexed demo provisions** (or the live count returned by the API), not “complete law”, “verified corpus”, or a larger target count. A citation key proves that a record was retrieved and displayed; it does not by itself prove that the record semantically entails a legal conclusion.

The loader normalizes jurisdiction tags case-insensitively. The raw JSONL currently contains `IN`, `INT`, and two lowercase `in` values; the effective API vocabulary is `IN` and `INT`. Do not treat normalization as legal review.

## Measured inventory

The counts below are record counts measured from the current JSONL files. They are not counts of statutes, pages, or authoritative provisions. Source labels are retrieval labels; they do not establish that every label has a verified official copy, current amendment status, or record-level URL.

| Current source label | Records | Effective jurisdiction |
|---|---:|---|
| Biological Diversity (Amendment) Act, 2023 (India) | 1 | IN |
| Biological Diversity Act, 2002 (India) | 8 | IN |
| Biological Diversity Rules / NBA guidelines (practice note) | 1 | IN |
| Copyright Act, 1957 (India) | 1 | IN |
| Designs Act, 2000 (India) | 1 | IN |
| Drugs and Cosmetics Act, 1940 (India) | 2 | IN |
| Drugs and Cosmetics Rules, 1945 (India) | 2 | IN |
| Drugs and Magic Remedies (Objectionable Advertisements) Act, 1954 + ASU-10 | 1 | IN |
| EU Directive 2004/24/EC (Traditional Herbal Medicinal Products) | 1 | INT |
| Geographical Indications of Goods Act, 1999 (India) | 2 | IN |
| Illustrative misappropriation cases (public record) | 1 | IN |
| Indian Patents Act, 1970 | 12 | IN |
| Interplay: TKDL & Biological Diversity Act | 1 | IN |
| Ministry of Ayush Source-Book (compiled practice note) | 1 | IN |
| Nagoya Protocol on Access and Benefit-Sharing (2014) | 1 | INT |
| New Drugs and Clinical Trials Rules, 2019 (India) | 1 | IN |
| Patent Cooperation Treaty (PCT) | 1 | INT |
| Patents (Amendment) Rules, 2024 (India) | 1 | IN |
| Practice note: Indian patent filing costs and timeline | 1 | IN |
| Practice note: registered Indian herb GIs | 1 | IN |
| Practice note: trade secret route for formulations | 1 | IN |
| Protection of Plant Varieties and Farmers' Rights Act, 2001 (India) | 2 | IN |
| Trade Marks Act, 1999 (India) | 2 | IN |
| Traditional Knowledge Digital Library (TKDL), Govt. of India | 2 | IN |
| US Dietary Supplement Health and Education Act (DSHEA) 1994 | 1 | INT |
| WIPO Treaty on IP, Genetic Resources and Associated Traditional Knowledge (2024) | 1 | INT |
| WTO TRIPS Agreement | 2 | INT |
| **Total** | **52** | **IN 45 / INT 7 after tag normalization** |

## Source-governance status

| Governance field | Current state | Release rule |
|---|---|---|
| Corpus count | 52 indexed records: 22 + 20 + 10 across the three JSONL files. | Surface the live API count and keep the 52-record demo label until reviewed corpus ingestion changes it. |
| Text status | 52/52 records are abridged summaries, not verbatim Acts, Rules, or treaties. | UI and briefings must say “Abridged demo excerpt”; never call these records verbatim or complete law. |
| Record-level URLs | No current JSONL record has a `source_url` field. | Do not invent or attach official deep links. A missing URL stays missing. |
| Publication dates | No current record has a `source_published_date`. | Omit dates when absent; do not infer them from a source name. |
| Verification dates | No current record has a `last_verified_date`. | Do not show a “last checked” date or verified badge. |
| Authority level | No current record has an `authority_level`; practice-note and secondary labels exist in source names. | Keep primary law, official guidance, practice notes, and secondary summaries visibly distinct. Unknown is not primary. |
| Language metadata | No current record has `language_available`; Hindi query retrieval uses backend normalization/glossary behavior. | Do not imply that the source text itself is available in Hindi. |
| Related-record metadata | No current record has `related_keys`. | Do not infer relationships from similar titles. |
| Retrieval inclusion | All 52 records are included in the current demo index. | Inclusion means retrievable, not legally approved or semantically validated. |
| Human legal review | Domain review of the top answer/source pairs is outstanding. | Do not write a false approval, reviewer name, reviewer date, or “reviewed by” statement. |

## Legal-status boundaries

### Biological Diversity Act wording

The current `BDA2002-6` and `TKDL-NBA` records use broad, pre-amendment-style wording around prior NBA approval. Before a judge-facing answer treats approval as a categorical requirement, a domain reviewer must reconcile current amended Sections 6/7, applicant classes, registration, approval at commercialisation, and applicable rules against authoritative consolidated text. The Ashwagandha prompt is a retrieval demonstration, not a final legal conclusion.

### WIPO GRATK treaty

The `WGRATK-2024` record is an abridged international record. Its current entry-into-force and applicable-status position has not been reviewed for this release. Do not describe it as binding law or as currently in force without an authoritative status check and a recorded review. Treaty legal-status review is outstanding.

### TKDL

The demo does not claim bulk or private access to the TKDL. The safe boundary is public descriptions, curated references, and classical-text references that are actually available to the team. Do not imply that the product has ingested a complete TKDL archive.

## Future ingestion rule

A future corpus release may add `source_url`, publication/verification dates, `text_status`, `authority_level`, `language_available`, and verified `related_keys`. Those fields are additive. Missing values must remain missing or `null`; the loader and UI must not manufacture provenance. Replace the abridged records with reviewed verbatim text and complete human legal review before widening the product's corpus or accuracy claim.
