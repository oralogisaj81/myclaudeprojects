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

## Project structure

- `src/` — React frontend
- `server/` — Express API (`server/index.js` is the entrypoint), `pg`
  connection pool, and route handlers under `server/routes/`
- `server/auth.js` — Better Auth configuration (email/password), reuses the
  same `pg` pool as the rest of the app
- `server/db.js` — schema creation + court seed data, run automatically on
  boot (also available standalone via `npm run migrate`)
