# Portfolio

Personal portfolio of Omkar Abhang: a public site, a private control panel and the API behind them,
deployed as one Docker Compose stack.

> The previous site (Create React App + Bootstrap + Express/MySQL) lives at the git tag `v1-legacy`.
> To reuse an old asset: `git show v1-legacy:src/images/Omkar.jpg > apps/web/public/omkar.jpg`

## Stack

| Part | Tech |
|---|---|
| `apps/web` | React + Vite + Tailwind (later: React Three Fiber, GSAP) |
| `apps/admin` | React + Vite + Tailwind, served on `admin.` subdomain |
| `services/api` | FastAPI, SQLAlchemy 2 (async, psycopg 3), Alembic, Postgres |
| `packages/ui` | Shared design tokens (Tailwind v4 theme + JS values) |
| `infra` | Caddy (automatic HTTPS, routing), nginx config for the SPAs, scripts |

## Layout

```
apps/
  web/            public site
  admin/          control panel
services/
  api/            FastAPI (app/{core,routers,models,schemas,services}, alembic/, tests/)
packages/
  ui/             theme.css + tokens.js
infra/
  Caddyfile       site → web, admin.site → admin, both /api/* → api
  nginx/          SPA server config used by the web/admin images
  scripts/        backup-db.sh
docs/ROADMAP.md   phases and decisions
```

## Local development

Requirements: Node 22+, Docker with Compose, Python 3.12 (only for running API tests outside Docker).

```bash
cp .env.example .env
npm install

# Option A: hot reload
npm run dev:stack      # Postgres + API with --reload → http://localhost:8000/api/docs
npm run dev:web        # http://localhost:5173
npm run dev:admin      # http://localhost:5174

# Option B: the production stack, exactly as deployed
docker compose up --build   # http://localhost and http://admin.localhost
```

API tests:

```bash
cd services/api
python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt
.venv/bin/ruff check . && .venv/bin/pytest
```

New migration (after adding models under `app/models` and importing them in `app/models/__init__.py`):

```bash
cd services/api && .venv/bin/alembic revision --autogenerate -m "describe change"
```

## Deployment

One VPS (~2 GB RAM) running `docker compose` behind Caddy.

1. Point `yourdomain.com` and `admin.yourdomain.com` A records at the server.
2. On the server: install Docker, clone this repo (e.g. `/opt/portfolio`), create `.env` with
   `SITE_ADDRESS=yourdomain.com`, `ADMIN_ADDRESS=admin.yourdomain.com` and a strong `POSTGRES_PASSWORD`.
3. If the GHCR packages are private, run `docker login ghcr.io` once on the server with a read-only token.
4. In GitHub → Settings → Secrets and variables → Actions, set variable `DEPLOY_ENABLED=true` and secrets
   `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_PATH`.

Every push to `main` then builds the images, pushes them to GHCR and runs
`docker compose pull && docker compose up -d` on the server.

Backups: `infra/scripts/backup-db.sh` (cron it on the server).
