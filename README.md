# Ringkas

A minimal URL shortener, inspired by [T.LY](https://t.ly/links). Paste a long
URL, get a short link back, and share it anywhere.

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

The `links` table is created automatically on first use — no manual
migration needed.

## Scripts

- `npm run dev` — start the local dev server
- `npm run build` — production build (`vite build`)
- `npm run preview` — preview the production build
- `npm run lint` — typecheck (`tsc --noEmit`)
- `npm test` — run the vitest unit tests (`vitest run`)

## How it works

- `POST /api/shorten` — body `{ url, customCode? }`, returns
  `{ code, originalUrl, shortUrl }`. Generates a random 7-character code
  unless a valid, unused `customCode` is supplied.
- Visiting a short link (e.g. `https://your-domain.com/abc1234`) redirects
  (302) to the original URL and increments its click counter.
  - In local dev, this is handled by `server.ts`.
  - On Vercel, `vercel.json` rewrites any single-segment path to
    `api/redirect.ts`, which looks up the code and redirects.

## Deploy (Vercel)

Deploy from `main` and set these environment variables in
Vercel > Settings > Environment Variables:

- `DATABASE_URL` — a Postgres connection string (e.g. from Vercel Postgres
  or Neon)
- `APP_URL` — the canonical URL of your deployment, e.g.
  `https://your-domain.com`

## Notes

- There is no login/dashboard in this version — links are created
  anonymously and are not listed anywhere in the UI. Click counts are
  tracked in the database for future use but are not currently displayed.
- Reserved paths (`/api/*`, `/favicon.ico`, `/robots.txt`, `/sitemap.xml`)
  can never be used as short codes or custom aliases.
