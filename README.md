# dms porto — Dimstoria

Portfolio site for Dimstoria (Dimas) — Director, Video Editor & Colorist
based in Jakarta. Live at https://dimstoria.studio (redeploy pending).

## Stack

- React 19 + Vite + Tailwind CSS 4 + TypeScript
- Express server (`server.ts`) for local development only
- Hosting: Vercel, from the `main` branch

## Run locally

```sh
npm install --legacy-peer-deps
cp .env.example .env
npm run dev
```

> `npm install` needs `--legacy-peer-deps`: vite 8.4 wants esbuild
> ^0.27/0.28 while the repo pins esbuild ^0.25, so a strict install fails
> with `ERESOLVE`.

## Scripts

- `npm run dev` — start the local dev server
- `npm run build` — production build (`vite build`)
- `npm run preview` — preview the production build
- `npm run lint` — typecheck (`tsc --noEmit`)
- `npm test` — run the vitest unit tests (`vitest run`)

## Modes

- **Just Guest** — public access to the showreel, grading slider, timeline
  cutdowns, and The Agent.
- **Dev Mode** — media studio and project-brief inbox, unlocked with a PIN.
  The PIN is set via the `STUDIO_DEV_PIN` environment variable only; there
  is no default PIN in the repo.

## Deploy (Vercel)

Deploy from `main` and set these environment variables in
Vercel > Settings > Environment Variables:

- `GEMINI_API_KEY`
- `STUDIO_DEV_PIN`
- `APP_URL=https://dimstoria.studio`

## Notes

- Project briefs are sent by email (mailto) — there is no form service or
  server inbox on a static-only deployment, and the site never claims a
  brief was saved unless the server actually saved it.
- Media-studio edits are device-only (localStorage / IndexedDB) and do not
  sync across devices.
- Gemini chat needs a server API (`/api/gemini/chat`); it is disabled in
  the static deployment until that handler moves to a Vercel Function.
- Inquiries and media config used to be stored in local `.data` JSON files
  by the Express server; that only works when the server is running.
