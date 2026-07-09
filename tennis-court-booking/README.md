# CourtSide

A small app for booking local tennis courts. React + Vite frontend, Express
API, Neon (Postgres) for persistence, Better Auth for accounts — all
deployed as a single Node process.

## Setup

1. Copy `.env.example` to `.env` and set:
   - `DATABASE_URL` — your Neon connection string.
   - `BETTER_AUTH_SECRET` — a random 32+ byte secret, e.g.
     `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.
   - `BETTER_AUTH_URL` — the origin the browser loads the app from
     (`http://localhost:5173` for local dev).
2. `npm install`
3. `npm run migrate:auth` — creates Better Auth's tables (`user`, `session`,
   `account`, `verification`). One-time step; re-run if auth config/plugins
   change.

## Local development

```
npm run dev
```

Runs the Vite dev server (with HMR) and the Express API together. Vite
proxies `/api/*` (including Better Auth's `/api/auth/*`) to the API so the
app behaves like a single service in the browser at `http://localhost:5173`.
The app's own schema (courts/bookings) is created and seeded automatically
the first time the server boots — no separate migration step needed for
that part.

Sign-in is required to use the app — there's no guest mode. Use the
sign-up form to create an account; booking a slot automatically attributes
it to whoever is signed in, and only that person can cancel it.

## Production (single artifact)

```
npm run build
npm start
```

`npm run build` compiles the frontend into `dist/`. `npm start` runs one
Express process that serves the built frontend and the `/api/*` routes —
that's the whole deployment, no separate frontend/backend services to
manage. Set `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (and
optionally `PORT`) in the host's environment.

## Deploying to Render

This repo includes `render.yaml` (at the repo root, one level above this
folder) as a Render Blueprint — Render deploys this directory as a single
Node web service (`rootDir: tennis-court-booking`), building with
`npm install && npm run build` and running `npm start`, exactly like the
production flow above.

One-time setup, from the [Render Dashboard](https://dashboard.render.com):

1. **New > Blueprint**, connect this GitHub repo. Render detects
   `render.yaml` automatically.
2. It'll prompt for the env vars marked `sync: false`:
   - `DATABASE_URL` — your Neon connection string (use the same one from
     local `.env`, or a separate Neon project for production).
   - `BETTER_AUTH_URL` — the URL Render assigns the service, e.g.
     `https://courtside.onrender.com` (visible in the dashboard once the
     service is created; if it's not known yet, deploy once, then set this
     and redeploy).
   - `BETTER_AUTH_SECRET` is generated automatically by Render — no input
     needed.
3. Apply the blueprint. After the first deploy, run the one-time schema
   setup against the same database (from your machine, since there's no
   shell access on the free plan): `npm run migrate:auth && npm run migrate`.

Render's free plan spins the service down after inactivity — the first
request after idling takes a few seconds to cold-start.

## Project structure

- `src/` — React frontend
- `server/` — Express API (`server/index.js` is the entrypoint), `pg`
  connection pool, and route handlers under `server/routes/`
- `server/auth.js` — Better Auth configuration (email/password), reuses the
  same `pg` pool as the rest of the app
- `server/db.js` — schema creation + court seed data, run automatically on
  boot (also available standalone via `npm run migrate`)
