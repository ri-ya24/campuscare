# CampusCare

AI-powered campus grievance management system (students, admins, department staff).

```
campuscare/
├── frontend/     React + Vite + Tailwind (static site)
├── backend/      Node.js + Express + PostgreSQL REST API
├── ai_service/   Python + Flask ML service (department / category / priority / duplicates)
├── render.yaml   One-click Render blueprint (DB + 3 services)
└── docker-compose.yml   Whole stack on a single machine
```

How they talk: `browser → frontend → backend (/api/*) → ai_service` and `backend → PostgreSQL`.
The browser only ever talks to the backend; the AI service is called server-to-server.

## Environment variables

| Service | Variable | Purpose |
|---|---|---|
| frontend | `VITE_API_URL` | Public URL of the backend (build-time) |
| backend | `DATABASE_URL` *(or `DB_HOST/DB_PORT/DB_NAME/DB_USER/DB_PASSWORD`)* | PostgreSQL |
| backend | `JWT_SECRET` | ≥ 32 random chars (required) |
| backend | `CLIENT_URL` | Allowed frontend origin(s), comma-separated, no trailing slash |
| backend | `AI_SERVICE_URL` | URL of the AI service |
| backend | `NODE_ENV=production`, `PORT` | Enables DB SSL; port (platforms set `PORT`) |
| ai_service | `PORT` | Set by the platform |

Templates: `frontend/.env.example`, `backend/.env.example`, `.env.example` (docker-compose).

## Run locally

```bash
# 1. AI service (http://127.0.0.1:8000)
cd ai_service && python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\Activate.ps1
pip install -r requirements.txt && python train_model.py && python app.py

# 2. Backend (http://localhost:5000) – needs a local Postgres database
cd backend && cp .env.example .env     # fill in DB + JWT_SECRET
npm install && npm run db:setup        # creates tables + demo accounts
npm run dev

# 3. Frontend (http://localhost:5173)
cd frontend && cp .env.example .env && npm install && npm run dev
```

## Deploy option A: Render (simplest)

1. Push this folder to GitHub.
2. Render → **New → Blueprint** → select the repo (uses `render.yaml`). It creates the Postgres DB, AI service, API and static site.
3. When prompted, or afterwards under each service's *Environment*, set:
   - `campuscare-web` → `VITE_API_URL` = `https://<campuscare-api>.onrender.com`
   - `campuscare-api` → `CLIENT_URL` = `https://<campuscare-web>.onrender.com`
   - `campuscare-api` → `AI_SERVICE_URL` = `https://<campuscare-ai>.onrender.com`
4. Redeploy `campuscare-web` after setting `VITE_API_URL` (it is baked in at build time).
5. Tables are created automatically on every API start (`npm run db:migrate`, idempotent).
6. Optional demo data: Render shell on the API service → `npm run db:seed`. **Change the demo passwords first** (see `backend/seed.js`) or create real users instead.

Free-tier note: free web services sleep after ~15 min idle; the first request can take 30–60 s. Submitting a grievance still works if the AI service is asleep (AI suggestions are skipped).

## Deploy option B: split hosting

- **Frontend** → Vercel / Netlify / Cloudflare Pages: root directory `frontend`, build `npm run build`, output `dist`, env `VITE_API_URL`. SPA rewrites are already included (`vercel.json`, `netlify.toml`, `public/_redirects`).
- **Backend** → Render / Railway / Fly.io (root `backend`, start `npm start`, run `npm run db:migrate` once per deploy) with a managed Postgres (Neon, Supabase, Render, Railway).
- **AI service** → Render / Railway / Fly.io (root `ai_service`; build `pip install -r requirements.txt && python train_model.py`; start `gunicorn app:app --bind 0.0.0.0:$PORT`). Each of the three folders also has a `Dockerfile` where applicable.
- **GitHub Pages** (frontend only): enable Pages → *GitHub Actions*, set repo variable `VITE_API_URL`; workflow `.github/workflows/deploy-frontend-github-pages.yml`.

## Deploy option C: Docker (VPS)

```bash
cp .env.example .env   # set DB_PASSWORD, JWT_SECRET, CLIENT_URL, PUBLIC_API_URL
docker compose up -d --build
docker compose exec backend node seed.js   # optional demo accounts
```
Frontend on :8080, API on :5000. Put a reverse proxy with HTTPS (Caddy / Nginx) in front for a real domain, and set `CLIENT_URL` / `PUBLIC_API_URL` to the HTTPS URLs.

## Health checks

- Backend: `GET /api/health`
- AI service: `GET /health`

## Demo accounts (after `npm run db:seed`)

`student@campuscare.demo`, `admin@campuscare.demo`, `department@campuscare.demo`, `maintenance@campuscare.demo`, `library@campuscare.demo`, … Passwords are in `backend/seed.js`. Do not leave them on a public deployment.

More about the features: [docs/PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md).
