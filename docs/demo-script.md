# 5-Minute Judging Demo Script — IP-SAKTI Sahayak

**Setup (before judges arrive):** backend + frontend already running locally; browser on http://localhost:3000; Hindi voice input tested once; offline mode badge visible if no API key.

## The pitch (30 s)
"IP-SAKTI Sahayak is a multilingual, source-cited AI assistant for Ayurveda intellectual property. India's AYUSH startups lose protection and market access because IP law spans patents, biodiversity, drug regulation and trade marks — and no tool answers across them. Our assistant answers with a citation on every claim, separates Indian from international law, and works in Hindi and English, with voice."

## Demo questions (in order)

**Q1 — Patents + biodiversity (75 s)**
Type: *"Do I need NBA approval to patent a new Ashwagandha tablet formulation?"*
→ Point out: answer cites **BDA2002-6** (Sec. 6, Biological Diversity Act) + **PA1970** clauses; click a `[KEY]` chip — the citation card scrolls and highlights; badge shows **India** regime.
Say: "Every claim traces to a provision. The auditor drops any uncited sentence — shown here as 'dropped'."

**Q2 — The traditional-knowledge bar (60 s)**
Type: *"Can I patent a classical Ayurvedic formulation as such?"*
→ Retrieval surfaces **PA1970-3P** (§3(p) TK bar) + **PA1970-3D** (§3(d) efficacy) — explain the two-step bar: classical formulation can't be patented as-is; a novel process or enhanced-efficacy derivative can.

**Q3 — Hindi voice (90 s)**
Toggle हिं, click 🎤, speak: *"क्या मुझे अश्वगंधा पेटेंट के लिए NBA की स्वीकृति चाहिए?"*
→ Answer returns in Hindi + English side by side; click 🔊 speak. Say: "A farmer or vaidya can ask in their own language — 2-min LLM round trip, citations intact."

**Q4 — International layer (60 s)**
Type: *"What must I disclose when filing this patent abroad via PCT?"*
→ **WGRATK-2024** (WIPO treaty disclosure of genetic resources + TK origin) with **International** badge, distinct from Indian clauses. Say: "The tool never blurs jurisdictions — India says NBA first; the treaty says disclose origin."

**Close (30 s)**
"When we don't know, we say so" — run one out-of-corpus question (e.g. *"How do I bake a cake?"*) → clean refusal. "That refusal is our anti-hallucination guarantee. 52 provisions today, 600+ at scale, every sentence cited. IP-SAKTI Sahayak — making India's traditional knowledge protectable by the people who hold it."

## Backup questions (if judges probe)
- GI for a herb-growing region → **GIA1999-11** (producer association applies)
- Export to USA → **USFDA-DSHEA** (supplement claims, no disease claims)
- Keep formula secret vs patent → **TS-PRACTICE** (NDA route, trade-offs)
- Advertising an Ayurvedic cure claim → **AYUSH-ADV** (DMRA 1954 + ASU-10)
- Farmers' seed rights on medicinal plants → **PVA2001-39**

## Timing budget
0:00 pitch → 0:30 Q1 → 1:45 Q2 → 2:45 Q3 (voice) → 4:15 Q4 → 5:00 close. If running long, drop Q2 and go Q1 → Q3 → Q4.
