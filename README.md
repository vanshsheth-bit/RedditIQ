# RedditIQ

RedditIQ is a full‑stack app that turns Reddit discussions into actionable insights with AI. It includes a Django backend and a Next.js (App Router) frontend.

## Stack
- Backend: Django REST Framework, Celery (async summarize), drf-spectacular (OpenAPI), PRAW (Reddit fetch)
- Frontend: Next.js 15 (App Router), TailwindCSS
- Auth: JWT (cookies for app) + API Key for Developer API
- Dev API: key‑auth endpoints under `/api/v1/dev/*`

---

## Getting Started (local)

### Prerequisites
- Docker and Docker Compose
- Node 18+
- An OpenAI API key (set `OPENAI_API_KEY` in backend env)

### 1) Backend

Use Docker Compose to run Postgres, the Django API server, and Celery worker.

```bash
# From repo root
docker compose up -d --build
# Web API is available at http://localhost:8000
# Swagger: http://localhost:8000/api/docs/
# Redoc:   http://localhost:8000/api/redoc/
```

Environment variables (sample):
```
SECRET_KEY=change-me
DEBUG=true
DATABASE_NAME=redditiq
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_HOST=db
DATABASE_PORT=5432
OPENAI_API_KEY=your_openai_key
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
# App runs at http://localhost:3000
```

The homepage provides a hero section with an image and a centered search. Results show AI Summary, Pros/Cons, Sentiment, and Sources.

---

## Developer API (for indie devs)
1. Visit `http://localhost:3000/dashboard/dev-api` and generate a key (Free plan).
2. Test the API:
   ```bash
   curl -X POST http://localhost:8000/api/v1/dev/search/ \
     -H "Authorization: Bearer YOUR_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{"query":"best budget phone 2025"}'
   ```
3. Usage and last used update on the Overview page.

CORS is configured to allow `http://localhost:3000` by default. For staging/prod, add your origins in env:
```
CORS_ALLOWED_ORIGINS=https://app.yourdomain.com,https://www.yourdomain.com
CSRF_TRUSTED_ORIGINS=https://app.yourdomain.com,https://www.yourdomain.com
```

---

## Repo scripts
Common tasks:
- `docker compose logs -f web worker` – follow backend logs
- `docker compose restart web worker` – restart services
- `npm run dev` (in `frontend/`) – run Next.js in dev mode

---

## Notes
- Mentions graph is disabled in UI and API responses by default (can be re‑enabled later).
- Cache keys for summaries are versioned via `AI_SUMMARY_VERSION`.
- Key rotation preserves monthly usage and last used across keys.

---

## License
Copyright © Vansh Sheth. All rights reserved.
