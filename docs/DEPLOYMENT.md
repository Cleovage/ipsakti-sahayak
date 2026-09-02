# Deployment Guide — IP-SAKTI Sahayak

Three supported paths, easiest to hardest. All of them run the same two services: FastAPI backend (`:8000`) and Next.js frontend (`:3000`).

## 0. Prerequisites

- Backend: Python 3.11+
- Frontend: Node 20+
- Optional: `GROQ_API_KEY` from console.groq.com (free tier). **Without it the app runs in offline-extractive mode — fully functional, honestly badged.**

## 1. Local / demo laptop (no Docker)

```bash
# Terminal 1 — backend
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --port 8000

# Terminal 2 — frontend
cd frontend
npm ci
npm run build
npx next start -p 3000
# → http://localhost:3000
```

Verify the stack: `bash scripts/smoke.sh`

**Demo-laptop checklist (SIH finale):**
- [ ] `pytest test_main.py -q` → 12+ passed
- [ ] `smoke.sh` all green
- [ ] Voice input tested once in the actual demo browser
- [ ] Offline mode tested: start backend WITHOUT the API key, confirm the amber badge
- [ ] Backup: `git clone` of this repo on the second laptop

## 2. Docker Compose (one command)

```bash
export GROQ_API_KEY=gsk_...        # optional
docker compose up --build -d
docker compose ps                  # wait for backend (healthy)
bash scripts/smoke.sh
```

- Backend listens on `:8000` with a container healthcheck on `/health`.
- Frontend is built with `NEXT_PUBLIC_API_URL=http://localhost:8000` — **change this if you're not accessing from localhost** (see §3).

## 3. Cloud (free tiers)

Recommended split: **Render/Railway** (backend) + **Vercel** (frontend).

### Backend → Render (free web service)
1. New Web Service → connect repo → root dir `backend`
2. Build: `pip install -r requirements.txt`
3. Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Env: `GROQ_API_KEY` (optional), `CORS_ORIGINS=https://your-app.vercel.app`
5. Note the URL: `https://ipsakti-api.onrender.com`

### Frontend → Vercel
1. Import repo → root dir `frontend`
2. Env var: `NEXT_PUBLIC_API_URL=https://ipsakti-api.onrender.com`
3. Deploy → `https://ipsakti-sahayak.vercel.app`

⚠️ **Render free tier sleeps after 15 min idle** — first request takes ~30 s to wake. For the judging demo, use the local path (§1) or Docker on a reserved machine; deploy the cloud URL as the "anytime" link in your submission.

## Environment variables

| Var | Where | Default | Meaning |
|---|---|---|---|
| `GROQ_API_KEY` | backend | unset → offline mode | Enables LLM composition + Hindi translation |
| `GROQ_MODEL` | backend | `llama-3.1-8b-instant` | Any Groq-hosted model id |
| `CORS_ORIGINS` | backend | `http://localhost:3000,http://127.0.0.1:3000` | Comma-separated allowed origins |
| `MAX_CLAUSES_RETURNED` | backend | `6` | Retrieval depth per query |
| `NEXT_PUBLIC_API_URL` | frontend (build-time) | `http://localhost:8000` | Backend base URL |

## Health & monitoring

- `GET /health` → `{status, clauses, index_ready, llm, mode}` — wire this to any uptime monitor (UptimeRobot free tier works).
- `GET /corpus` → clause count + source list — quick corpus sanity check.
- Backend logs a request id + latency per `/ask` call — grep-able in any log drain.

## Failure modes & fallbacks

| Symptom | Cause | Fix |
|---|---|---|
| Amber "Offline · extractive" badge | No/invalid `GROQ_API_KEY` | Intentional fallback — set key & restart for LLM mode |
| "Backend returned 502/000" in UI | Backend down or wrong `NEXT_PUBLIC_API_URL` | Check `/health`; rebuild frontend after changing the URL (it's baked at build time) |
| `0 uncited claims dropped` always, but answers look weak | Retrieval too narrow | Raise `MAX_CLAUSES_RETURNED`; verify corpus JSONL loaded (clause count in `/health`) |
| CORS error in browser console | Origin not in `CORS_ORIGINS` | Add the frontend origin, restart backend |
| Port 3000 serving stale build | Orphaned `next start` on Windows | `netstat -ano \| grep :3000` → `taskkill /F /T /PID <pid>` → restart |
