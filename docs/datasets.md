# Corpus Sources — IP-SAKTI Sahayak

All sources are official Government of India / international-treaty publications. Our demo corpus uses **abridged summaries** written from these acts (flagged `abridged: true`, `note:` in every clause) — for the finale, ingest the verbatim texts below.

| # | Source | Official portal (domain) | What we extract | Access / license notes |
|---|--------|--------------------------|-----------------|------------------------|
| 1 | Indian Patents Act 1970 | ipindia.gov.in → Acts & Rules | Sec. 2, 3(b)–3(p), 6, 10, 25, 64, 84 (patentability bars incl. §3(p) TK clause, opposition, revocation, compulsory licence) | Public statute; free download |
| 2 | Patents (Amendment) Rules 2024 | ipindia.gov.in → Acts & Rules | Amended timelines (31-month RFE), divisional filings, opposition procedure | Public; free download |
| 3 | Biological Diversity Act 2002 + Rules 2004 | moef.gov.in / nbaindia.org | Sec. 2, 3, 4, 6, 7, 18, 20–21, 55–58 (NBA approval, ABS, penalties) | Public; free download |
| 4 | Biological Diversity (Amendment) Act 2023 | moef.gov.in | Exemptions for AYUSH practitioners, value-added products, codified traditional uses | Public; free download |
| 5 | Drugs & Cosmetics Act 1940 + Rules 1945 (ASU chapter, Sch. T) | cdsco.gov.in / ayush.gov.in | Sec. 3(a), 3(e); Rules 152–158; Schedule T GMP; classical vs proprietary pathway | Public; free download |
| 6 | New Drugs & Clinical Trials Rules 2019 (ASU appendices) | cdsco.gov.in | New ASU drug definitions, clinical evidence requirements | Public; free download |
| 7 | GI of Goods Act 1999 | ipindia.gov.in | Sec. 2(f), 11 (herb/agri GIs, producer associations) | Public; free download |
| 8 | Protection of Plant Varieties & Farmers' Rights Act 2001 | plantauthority.gov.in | Sec. 15 (EDUS registration), Sec. 39 (farmers' rights) | Public; free download |
| 9 | Trade Marks Act 1999 | ipindia.gov.in | Sec. 2(zb), 9, 18, 23 (brand protection) | Public; free download |
| 10 | WIPO GRATK Treaty 2024 | wipo.int → treaties | Arts. 3–6 (disclosure of GR/TK origin in patent applications) | Public; official text |
| 11 | PCT + TRIPS + Nagoya Protocol | wipo.int / wto.org / cbd.int | PCT Arts. 3–5, 18; TRIPS Art. 27, 22–24; Nagoya Arts. 4–7, 15–16 | Public; official texts |
| 12 | TKDL (Traditional Knowledge Digital Library) | tkdl.res.in | Prior-art awareness; access is for patent offices — NOT bulk-downloadable. Use classical-text references (Charaka, Sushruta, Ashtanga Hridaya editions) + TKDL public abstracts instead | Restricted — see note |
| 13 | Drugs & Magic Remedies Act 1954 + Ayush ASU-10 (2024) | ayush.gov.in → notifications | Prohibited advertisement claims for ASU products | Public; free download |
| 14 | US DSHEA / EU 2004/24/EC (export pathways) | fda.gov / europa.eu | Dietary-supplement vs drug (US); traditional-use registration (EU) | Public; official texts |

**Verification note:** domains checked 2026-09-02 via web search; deep links change — always land on the domain and navigate to Acts/Rules sections. Do not scrape behind login walls; all the above are direct public downloads.

**Corpus growth plan:** 52 clauses (demo, abridged) → ~600+ verbatim clauses at finale by scripting the PDF → clause splitter (`engine/retrieval.py` already normalizes keys/jurisdictions).
