"""Temp probe: verify candidate gold-set questions against the real index. Deleted after use."""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from engine.retrieval import build_index  # noqa: E402

DATA = Path(__file__).resolve().parent / "data"

CASES = [
    ("Do I need NBA approval before applying for a patent on an Ashwagandha formulation?", ["BDA2002-6"]),
    ("What prior approval is required from the NBA before I file an IPR application based on Indian biological resources?", ["BDA2002-6"]),
    ("Can I patent a classical Ayurvedic formulation as such?", ["PA1970-3P", "PA1970-3D"]),
    ("Is a new form of a known substance patentable without enhanced efficacy?", ["PA1970-3D"]),
    ("Does a foreign company need NBA approval to access Indian biological resources?", ["BDA2002-3"]),
    ("Do we need NBA approval to transfer research results to a foreign university?", ["BDA2002-4"]),
    ("What do I need to disclose when filing a patent application abroad via PCT?", ["WGRATK-2024", "PCT-ART5"]),
    ("Does WIPO require disclosure of genetic resources and traditional knowledge origin in patent applications?", ["WGRATK-2024"]),
    ("Can I register the brand name of my Ayurvedic product as a trademark?", ["TMA1999-2"]),
    ("What FDA rules apply when I export Ayurvedic products to the USA as dietary supplements?", ["USFDA-DSHEA"]),
    ("How can I sell traditional herbal medicinal products in the European Union market?", ["EU-THMPD"]),
    ("Can my Ayurvedic advertisement claim the product cures a disease?", ["AYUSH-ADV"]),
    ("What rights do farmers have to save, reuse and exchange seed of registered plant varieties?", ["PVA2001-39"]),
    ("What licence do I need for manufacturing ASU drugs and what are the Schedule T GMP requirements?", ["DCA1940-SCHT"]),
    ("Who can apply for geographical indication registration and what is the procedure?", ["GIA1999-11"]),
    ("What should I check before filing a traditional medicine patent - TKDL prior art search and NBA clearance?", ["TKDL-NBA"]),
    ("Can I get a compulsory licence on a patented drug after three years?", ["PA1970-84"]),
    ("How can I oppose a patent granted on traditional knowledge of an indigenous community?", ["PA1970-25K"]),
    ("Should I keep my formulation secret instead of patenting it?", ["TS-PRACTICE"]),
    ("How is equitable benefit sharing with local communities decided?", ["BDA2002-20"]),
    ("क्या मुझे अश्वगंधा पेटेंट (IPR) के लिए NBA की स्वीकृति चाहिए?", ["BDA2002-6"]),
    ("क्या मैं अपने आयुर्वेदिक उत्पाद का ब्रांड नाम trademark के रूप में पंजीकरण करा सकता हूँ?", ["TMA1999-2"]),
    ("How do I bake a chocolate cake at home?", []),
    ("What is the cricket score in today's match?", []),
]

clauses, r = build_index(DATA)
print(f"index: {len(clauses)} clauses")
passed = 0
for q, expected in CASES:
    hits = r.search(q, top_k=6)
    keys = [c.cite_key for c, s in hits]
    if not expected:
        ok = len(hits) == 0
        detail = "EMPTY" if ok else f"UNEXPECTED HITS: {[(k, round(s, 2)) for k, s in zip(keys, [s for _, s in hits])]}"
    else:
        ok = any(k in keys for k in expected)
        detail = " ".join(keys) if not ok else " ".join(keys)
    passed += ok
    mark = "PASS" if ok else "FAIL"
    print(f"[{mark}] exp={expected or '[]'} got={detail}  :: {q[:70]}")
print(f"\nrecall: {passed}/{len(CASES)} = {passed/len(CASES):.3f}")
