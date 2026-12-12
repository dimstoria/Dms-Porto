# Ringkas

A minimal URL shortener. Paste a long URL, get a short link back, and share
it anywhere.

Live at [rks.biz.id](https://rks.biz.id).

## Stack

- React 19 + Vite + Tailwind CSS 4 + TypeScript
- Express server (`server.ts`) for local development only
- Postgres for storing short links (works with Vercel Postgres, Neon,
  Supabase, or any standard Postgres instance)
- Hosting: Vercel, via `vercel.json` rewrites + serverless functions under
  `api/`

## Run locally

```sh
npm install
cp .env.example .env
# edit .env: set DATABASE_URL to a reachable Postgres instance
npm run dev
```

The `links` and `rate_limits` tables are created automatically on first
use — no manual migration needed.

## Scripts

- `npm run dev` — start the local dev server
- `npm run build` — production build (`vite build`)
- `npm run preview` — preview the production build
- `npm run lint` — typecheck (`tsc --noEmit`)
- `npm test` — run the vitest unit tests (`vitest run`)

## How it works

- `POST /api/shorten` — body `{ url, customCode? }`, returns
  `{ code, originalUrl, shortUrl }`. Generates a random 5-character code
  unless a valid, unused `customCode` is supplied.
  - Rate limited per client IP: 10 requests per 10 minutes by default.
    Override with `RATE_LIMIT_MAX` and `RATE_LIMIT_WINDOW_MINUTES`.
    Responses over the limit are `429` with a `Retry-After` header.
  - IPs are SHA-256 hashed with `node:crypto` before being stored in the
    `rate_limits` table; raw IPs are never persisted.
  - The table has a `window_start` index. Expired rows (older than
    `max(24 hours, 2x window)`) are pruned by the daily Vercel cron
    (`GET /api/cleanup`, 03:00 UTC), not on the request path. Cleanup
    deletes in batches of at most 500 rows and at most 5,000 rows per run,
    guarded by a Postgres advisory lock so only one instance cleans at a
    time. The endpoint requires `Authorization: Bearer <CRON_SECRET>`;
    without the secret configured it answers `503`.
  - In local/self-hosted Express, `TRUST_PROXY_HOPS` states how many
    proxies in front of the server are trusted (default `0`). With the
    default, forwarded headers are ignored and the limiter uses the
    socket address; set it to the exact number of trusted proxies (1 for
    one proxy, 2 for two, and so on). The valid range is 0-10; values
    above 10, invalid values, or negative values fail closed back to
    `0`. On Vercel, the platform-provided forwarded headers are used
    instead.
  - If the limiter query fails, the API answers `500` instead of silently
    allowing the request.
- Visiting a short link (e.g. `https://rks.biz.id/abc12`) redirects (302)
  to the original URL and increments its click counter.
  - The click update is awaited before the redirect, but a failed update
    is logged and never blocks the redirect.
  - A failed database lookup returns a clean `500` without internal details.
  - In local dev, this is handled by `server.ts`.
  - On Vercel, `vercel.json` rewrites any single-segment path to
    `api/redirect.ts`, which looks up the code and redirects.

## Deploy (Vercel)

Deploy from `main` and set these environment variables in
Vercel > Settings > Environment Variables:

- `DATABASE_URL` — a Postgres connection string (e.g. from Vercel Postgres
  or Neon)
- `APP_URL` — the canonical URL of the deployment, e.g.
  `https://rks.biz.id`
- `RATE_LIMIT_MAX` — optional, max `POST /api/shorten` requests per IP
  per window (default `10`)
- `RATE_LIMIT_WINDOW_MINUTES` — optional, rate-limit window in minutes
  (default `10`)
- `CRON_SECRET` — required in Production so the daily `/api/cleanup`
  cron is authorized (set a random value; never commit the real one)

## Notes

- There is no login/dashboard in this version — links are created
  anonymously and are not listed anywhere in the UI. Click counts are
  tracked in the database for future use but are not currently displayed.
- Reserved paths (`/api/*`, `/favicon.ico`, `/robots.txt`, `/sitemap.xml`)
  can never be used as short codes or custom aliases.
