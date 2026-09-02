#!/usr/bin/env bash
# IP-SAKTI Sahayak — end-to-end smoke test
# Boots nothing itself; verifies a RUNNING stack. Exit non-zero on first failure.
# Usage: bash scripts/smoke.sh [API_URL] [WEB_URL]
set -u
API="${1:-http://localhost:8000}"
WEB="${2:-http://localhost:3000}"
PASS=0; FAIL=0

ok()   { PASS=$((PASS+1)); echo "  ✓ $1"; }
bad()  { FAIL=$((FAIL+1)); echo "  ✗ $1"; }
need() { command -v "$1" >/dev/null 2>&1 || { echo "missing dependency: $1"; exit 2; }; }
need curl; need python

echo "== IP-SAKTI Sahayak smoke test =="

echo "[1/6] Backend health"
H=$(curl -s -o /dev/null -w "%{http_code}" "$API/health")
[ "$H" = "200" ] && ok "GET /health → 200" || bad "GET /health → $H"

echo "[2/6] Backend clause count"
N=$(curl -s "$API/health" | python -c "import json,sys; print(json.load(sys.stdin)['clauses'])" 2>/dev/null)
[ -n "$N" ] && [ "$N" -ge 50 ] 2>/dev/null && ok "clauses=$N (>=50)" || bad "clauses=$N"

echo "[3/6] /ask citation integrity (EN)"
R=$(curl -s -X POST "$API/ask" -H "Content-Type: application/json" \
  -d '{"question":"Do I need NBA approval to patent an Ashwagandha formulation?","lang":"en"}')
INL=$(printf '%s' "$R" | python -c "
import json,sys,re
d=json.load(sys.stdin)
inline=set(re.findall(r'\[([A-Z0-9-]+)\]', d['answer_en']))
cited={c['cite_key'] for c in d['citations']}
print('OK' if inline and inline<=cited and len(cited)>0 else 'BAD')")
[ "$INL" = "OK" ] && ok "all inline cite keys resolve to citation cards" || bad "citation mismatch"

echo "[4/6] /ask Hindi query"
R=$(curl -s -X POST "$API/ask" -H "Content-Type: application/json" \
  -d '{"question":"क्या मुझे अश्वगंधा पेटेंट के लिए NBA की स्वीकृति चाहिए?","lang":"hi"}')
NC=$(printf '%s' "$R" | python -c "import json,sys; print(len(json.load(sys.stdin)['citations']))")
[ -n "$NC" ] && [ "$NC" -ge 1 ] 2>/dev/null && ok "Devanagari query returned $NC citations" || bad "hindi query citations=$NC"

echo "[5/6] Refusal path (out-of-corpus)"
R=$(curl -s -X POST "$API/ask" -H "Content-Type: application/json" \
  -d '{"question":"How do I bake a chocolate cake?","lang":"en"}')
NC=$(printf '%s' "$R" | python -c "import json,sys; print(len(json.load(sys.stdin)['citations']))")
[ "$NC" = "0" ] && ok "cake question → no fabricated citations" || bad "hallucination risk: $NC citations on off-topic query"

echo "[6/6] Frontend serving"
H=$(curl -s -o /dev/null -w "%{http_code}" "$WEB/")
[ "$H" = "200" ] && ok "GET / → 200" || bad "GET / → $H"

echo ""
echo "Result: $PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ] || exit 1
