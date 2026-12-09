# Dharma Setu

Live site: https://dharmasetu-prod-website.vercel.app (deploys automatically from `main`).

Dharma Setu is a Sanatana Dharma platform that brings temple services, sacred commerce, learning and practice online. The MVP launches with four modules:

- **Paroksha Seva** - remote poojas and sevas at temples
- **Dharma Mart** - pooja samagri, prasadam and devotional products
- **Dharma Gurukul** - courses, stories and texts on Sanatana Dharma
- **Meditation Zone** - guided meditation, including the Chanting Zone

All other modules show a "Coming soon" page until temples and partners are onboarded. Which views are live is controlled by `MVP_LIVE_VIEWS` in `frontend/src/routes.ts`.

## Live site and MVP dashboard

The site deploys on Vercel from this repository. An internal **MVP Launch Control dashboard** (board, modules and scope, Razorpay steps, launch checklist, specifications, activity) is served at `/admin/mvp-dashboard`:

- Vercel: `https://dharmasetu-prod-website.vercel.app/admin/mvp-dashboard` (read-only snapshot)
- Local, editable: `http://localhost:4322/admin/mvp-dashboard` (run `node server.js` in `D:\Dharmasetu\launch-control`)
- Local, read-only copy through the Vite dev server: `http://localhost:3000/admin/mvp-dashboard`

The old `/mvp-dashboard` address redirects there. The pages are sent with `X-Robots-Tag: noindex, nofollow` and `/admin/` is disallowed in `robots.txt`, but **they are not password-protected**: anyone with the address can read them.

The source of truth is `APP_STATUS.json` in the repository root, edited through the local dashboard. To update the website copy, run `node publish.js --push` in the launch-control folder: it writes `frontend/public/admin/mvp-dashboard/` (the page, `data/snapshot.json` and `data/specs.json`), commits it with `APP_STATUS.json` and pushes, and Vercel redeploys.

## Tech stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, `motion`, `react-router-dom`, PWA via `vite-plugin-pwa`
- **Backend:** Node.js 20+, Express 5, Joi validation, JWT auth, Helmet, CORS, rate limiting, Pino logging
- **Storage:** SQLite by default (`backend/data/dharmasetu.db`); PostgreSQL when `DATABASE_URL` is set (`backend/db/`)
- **Realtime:** WebSockets via `ws` (the Vite dev server proxies `/ws`)
- **AI:** Gemini through `@google/genai`, called from the server only; the API key is never sent to the browser

## Quick start

Prerequisites: Node.js >= 20 and npm.

```bash
npm ci
cp .env.example .env     # then edit the values
npm run dev              # frontend only, http://localhost:3000
npm run server           # backend API, http://localhost:5000
npm run dev:fullstack    # both together
```

The frontend reads static data from `frontend/public/data/*.json`, so the site browses (temples, products, poojas, scriptures, and so on) with only `npm run dev`. Login, bookings, payments and the AI Guru need the backend running.

In dev, Vite proxies `/api` to `http://localhost:5000` and `/ws` to `ws://localhost:5000`.

Note: `.env.example` ships a placeholder `DATABASE_URL`. If you leave it in, the backend tries PostgreSQL. For the default SQLite store, remove or comment out that line in your `.env`.

## Scripts

| Script | What it does |
|--------|--------------|
| `npm run dev` | Vite dev server for the frontend on port 3000 |
| `npm run build` | Production frontend build into `dist/` (also writes `sitemap.xml` and `robots.txt`) |
| `npm run build:prod` | Same build; used by the Dockerfile |
| `npm run preview` | Serve the built frontend on port 4173 |
| `npm run typecheck` | `tsc --noEmit` against `frontend/tsconfig.json` |
| `npm run lint` | Alias of the type check (there is no separate linter) |
| `npm run server` | Start the Express backend with `.env` loaded |
| `npm run start` | Same command as `server` (used for production start) |
| `npm run dev:fullstack` | Frontend dev server and backend together |
| `npm run preview:fullstack` | Built-frontend preview and backend together |
| `npm test` | Backend test suite: `node --test backend/tests/*.test.js` |
| `npm run ci:check` | `typecheck`, then `build`, then `test` |
| `npm run analyze` | Build with `--mode analyze` |
| `npm run db:migrate` | Apply `backend/scripts/schema.sql` (idempotent) |
| `npm run db:seed` | Seed JSON data into the database |
| `npm run db:reset` | Run migrations with `--reset` |
| `npm run db:backup` | Run `backend/scripts/db-backup.js` |
| `npm run db:audit` | Run `backend/scripts/disaster-recovery.js` |

Scripts that start the backend, run tests or touch the database use `node --env-file=.env`, so a `.env` file must exist.

## Environment variables

Copy `.env.example` to `.env`. Never commit `.env`.

| Variable | Required | Purpose |
|----------|----------|---------|
| `NODE_ENV` | Yes | `development` locally, `production` when deployed |
| `PORT` | No | Backend port (default 5000) |
| `FRONTEND_URL` | Yes | Allowed browser origin for CORS (`http://localhost:3000` locally) |
| `JWT_SECRET` | Yes | Secret for signing access tokens |
| `JWT_REFRESH_SECRET` | Yes | Separate secret for refresh tokens |
| `GOOGLE_CLIENT_ID` | For Google sign-in | Google OAuth 2.0 client ID |
| `GEMINI_API_KEY` | No | Enables live AI Guru answers; the core site runs without it |
| `DATABASE_URL` | Production | PostgreSQL connection string; when unset, SQLite is used |
| `SITE_URL` | No (build time) | Public site address for `sitemap.xml` and `robots.txt`; not listed in `.env.example`. Falls back to Vercel's `VERCEL_PROJECT_PRODUCTION_URL` or `VERCEL_URL` |

The backend reads further optional variables not listed in `.env.example`, among them `SQLITE_DB_PATH`, `PG_POOL_MAX`, `PGSSL`, `LOG_LEVEL`, `CLUSTER_MODE`, `RAZORPAY_KEY_ID`, `PAYMENT_SECRET_KEY`, `PAYMENT_WEBHOOK_SECRET`, `WEBHOOK_SIGNING_SECRET`, `SECURITY_ALERT_WEBHOOK_URL` and `GOOGLE_SHEETS_WEBHOOK_URL`. Search `process.env` in `backend/` before relying on one.

## Routes

Pages live at real paths, defined in `frontend/src/routes.ts`. Old `#/...` hash links are converted to the matching path on load.

| Path | Module | Live in MVP |
|------|--------|-------------|
| `/` | Home | Yes |
| `/paroksha-seva` | Paroksha Seva | Yes |
| `/dharma-mart` | Dharma Mart | Yes |
| `/dharma-gurukul` | Dharma Gurukul | Yes |
| `/meditation-zone` | Meditation Zone | Yes |
| `/chanting-zone` | Chanting Zone (japa and slokas) | Yes |
| `/temple/:id`, `/event/:id`, `/read/:id` | Detail pages linked from live modules | Yes |
| `/saved-insights`, `/admin`, `/privacy` | Supporting pages | Yes |
| `/admin/mvp-dashboard` | MVP Launch Control (read-only snapshot, noindex) | Internal |
| `/daily-sadhana` | Daily Sadhana | Coming soon |
| `/my-bookings` | My bookings (inside Paroksha Seva) | Live (bookings tab of Paroksha Seva) |
| `/temple-histories`, `/vedic-scriptures` | Temples, Vedic Scriptures | Coming soon |
| `/pooja-services`, `/yatras`, `/yatra-planner` | Poojas, Yatras, Yatra Planner | Coming soon |
| `/state-sanctuary`, `/temple-restoration`, `/submit-temple` | Sanctuary and restoration | Coming soon |
| `/chakra-sanctuary`, `/cosmic-alignment` | Practice pages | Coming soon |

Check `MVP_LIVE_VIEWS` and `isLive()` in `routes.ts` for the authoritative list; the table above reflects it at the time of writing.

## Project structure

```
backend/            Express 5 API (index.js entry)
  adapters/ builders/ container/ cqrs/ data/ db/ eventSourcing/ events/
  middleware/ migrations/ repositories/ routes/ scripts/ services/
  strategies/ tests/ utils/
frontend/           Vite + React app (root of the Vite project)
  src/              App.tsx, routes.ts, components, contexts, hooks, services
  public/           data/*.json, images, manifest, admin/mvp-dashboard/
  vite.config.ts
docs/               image-inventory.csv (catalogue of site imagery)
project_docs/       Specifications and guides
infrastructure/     nginx and terraform
.github/workflows/  ci.yml
dist/               Build output (generated, not committed)
Dockerfile  docker-compose.yml  vercel.json
ARCHITECTURE.md  DEPLOYMENT.md
```

`docs/image-inventory.csv` lists the images used on the site; update it when imagery changes.

## Deploying

### Vercel (frontend)

Import the GitHub repository in Vercel, or run `npx vercel deploy --prod`. `vercel.json` sets the Vite framework, `npm ci` and `npm run build`, the `dist` output directory, SPA rewrites to `/index.html`, noindex headers for `/admin/`, a redirect from the old `/mvp-dashboard`, and long-lived caching for `/assets/`.

For a custom domain, set `SITE_URL` (for example `https://example.com`) in the Vercel project settings so the sitemap and `robots.txt` use it.

The backend is **not** deployed on Vercel. Without it the deployed site is a static browse-only site; login, bookings, payments and the AI Guru will not work.

### Docker (full stack)

`Dockerfile` is a two-stage build that serves the backend on port 5000 with the built `dist/` and the static data. `docker-compose.yml` runs nginx, the backend and PostgreSQL 16 on separate networks (database has no published port).

```bash
docker build -t dharma-setu:latest .
docker run -p 5000:5000 --env-file .env dharma-setu:latest
```

For compose, `POSTGRES_PASSWORD` and `JWT_SECRET` are required in the host environment; see `docker-compose.yml` and the nginx and certificate paths under `infrastructure/`. `DEPLOYMENT.md` covers migrations (`npm run db:migrate`, `npm run db:seed`), health checks (`GET /api/health`, `GET /api/readiness`) and backups. `ARCHITECTURE.md` describes the code layering.

## Testing and CI

```bash
npm test             # backend tests (node --test)
npm run typecheck    # TypeScript
npm run ci:check     # typecheck + build + test
```

`.github/workflows/ci.yml` runs on pushes to `main` and `develop` and on pull requests to `main`, with three jobs on Node 20:

1. **Typecheck & Build:** `npm ci`, `npm run typecheck`, `npm run build`, uploads `dist/` as an artifact.
2. **Backend Tests:** `node --test backend/tests/*.test.js` (after job 1).
3. **Quality Checks:** `npm audit --audit-level=high` and a TruffleHog secret scan, both non-blocking.

There are no frontend tests.

## Security notes

- Never commit `.env`; it is git-ignored. Secrets come from environment variables only.
- Generate strong, distinct values for `JWT_SECRET` and `JWT_REFRESH_SECRET`.
- Open launch blockers are tracked in the MVP dashboard (critical items C01-C07 in `tracker.json`). The backend is **not production-ready** until those are closed.

## Contributing

1. Branch from `main`.
2. Make your change and run `npm run typecheck` and `npm run build` (or `npm run ci:check`, which also runs the tests).
3. Open a pull request to `main`.
4. If your change affects launch status, update `tracker.json` / `modules.json`.

## License

No licence file yet.
