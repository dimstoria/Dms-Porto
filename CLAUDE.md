# Ringkas

URL shortener at https://rks.biz.id (goal: feel like t.ly). Repo: dimstoria/ringkas.

## Current stack
- Frontend: React 19 + Vite + Tailwind 4 + TypeScript (`src/`, `index.html`, `public/`).
- API: Vercel serverless functions in `api/` (shorten, redirect, stats, cleanup); shared logic in `lib/` (db, shorten, rate-limit, trust-proxy).
- `server.ts`: Express server for local dev/self-host only.
- DB: Postgres via `pg`; tables `links` and `rate_limits` are created on first use (`lib/db.ts`).
- Browser extension (Chrome/Edge, MV3): `extension/`, calls `https://rks.biz.id/api/shorten`.
- Tests: vitest (`*.test.ts` next to code), `node --test` for `extension/lib.test.mjs`.

## Commands
- `npm run dev` · `npm run build` · `npm run lint` (tsc) · `npm test` (vitest)
- Rust (once `backend/` exists): `cargo fmt`, `cargo clippy -- -D warnings`, `cargo test`

## Planned upgrade
Rewrite the backend in Rust (Axum) under `backend/`, keep the frontend, move hosting from Vercel to the owner's VPS. Plan lives in `docs/upgrade-plan.md`.

## API contract (must stay identical across the rewrite)
- `POST /api/shorten` `{url, customCode?}` → 201 `{ok:true, code, originalUrl, shortUrl}`; errors `{ok:false, error}`; 429 + `Retry-After` when rate limited.
- `GET /api/stats?code=` → `{ok:true, code, clicks, createdAt}`.
- `GET /:code` → 302 to the original URL, clicks +1 (a failed click update never blocks the redirect).
- `GET /api/health` → `{ok:true, service:"ringkas"}`. `GET /api/cleanup` needs `Authorization: Bearer <CRON_SECRET>`.
- Codes: `^[a-zA-Z0-9_-]{3,32}$`, random ones are 5 chars; reserved names (api, favicon.*, robots.txt, sitemap.xml, logo file) never usable.
- Client IPs are SHA-256 hashed before storage; `TRUST_PROXY_HOPS` 0-10, invalid → 0.

## Rules
- User-facing text (UI, API error messages, extension) is Indonesian; code and comments in English.
- Never commit secrets or real `.env` values. Never run commands on the live VPS or production DB without the owner's explicit yes.
- Small, reviewable changes on a branch + PR; run lint and tests before calling work done.

## Agent team (`.claude/agents/`)
Start big work with `ringkas-lead`; it plans and says which agent does each step.
- `ringkas-lead` plans and splits work · `rust-backend` Axum API · `frontend` React UI
- `database` schema and data migration · `extension` Chrome/Edge extension
- `reviewer` runs tests and reviews diffs · `deploy-vps` VPS, Docker, reverse proxy, CI
