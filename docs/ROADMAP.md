# Roadmap

The site goes live at Phase 2; every phase after that improves a running site.

| Phase | Deliverable | Status |
|---|---|---|
| 0. Skeleton | Monorepo, Dockerfiles, compose, Caddy, CI, hello-world live on the domain | in progress |
| 1. API + data | Content model, Alembic migrations, seed script, public snapshot endpoint, contact endpoint | |
| 2. Public site (2D) | All sections read from the published snapshot; responsive; SEO. **Launch v1, retire the old site** | |
| 3. Control panel | Auth (argon2 + JWT cookie + rate limit, optional TOTP), CRUD, uploads, inbox, publish/rollback | |
| 4. Motion + hero | GSAP reveals, lightweight R3F network (instanced, ~150 nodes, pauses off-screen) | |
| 5. Architecture Lab | 3D lab driven by a live SSE telemetry stream from FastAPI (stretch: real Mosquitto container) | |
| 6. Extras | Cookie-free analytics, "this site is a system" panel, `curl` resume, case studies, blog | |

## Phase 0 checklist

- [x] Tag old site as `v1-legacy`; start this branch clean (no old code, no `node_modules/` or `build/`)
- [x] npm workspaces: `apps/web`, `apps/admin`, `packages/ui`
- [x] FastAPI service with `/api/health` + `/api/health/ready`, Alembic wired, tests
- [x] Dockerfiles (multi-stage, non-root API), `docker-compose.yml` + dev override, Caddyfile
- [x] CI with path filters; deploy workflow (disabled until the server exists)
- [ ] `docker compose up --build` verified locally
- [ ] Domain bought, VPS created, DNS pointed
- [ ] Deploy enabled; hello-world live over HTTPS

## Content architecture (Phase 1+)

```
Admin edits → Postgres (draft tables) → [Publish] → versioned JSON snapshot
                                                     ↓
                                   Public site reads one cached snapshot
```

- Each publish is an immutable version → one-click rollback.
- The public site only reads the snapshot, so it stays fast and keeps working if the API is down.

## Rules

- Never show client architecture, names or real data; the Architecture Lab uses simulated telemetry.
- Performance budget: one heavy WebGL scene (the lab); the hero stays light.
- Accessibility: respect `prefers-reduced-motion`; every 3D/animated view has a static fallback.
