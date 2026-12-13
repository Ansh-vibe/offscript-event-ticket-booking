# OFFSCRIPT — Event Ticket Booking System

**Discover your next unforgettable moment.**

OFFSCRIPT is a full-stack event ticket booking platform built for the
Incubyte TDD Kata: discover concerts, conferences, sports and theatre, book
tickets against real seat inventory, and manage events as an organiser. Every
booking is persisted in PostgreSQL; inventory can never be oversold, even
under concurrent requests.

## Live deployment

- **Web:** https://offscript-web-three.vercel.app
- **API:** https://offscript-api-one.vercel.app/api/health
- **Database:** Supabase PostgreSQL (Mumbai), migrations and seed run during
  the API project's Vercel build.

## Features

- Premium purple, photo-led UI: dark concert hero, rounded event cards with
  date badges, category pills, booking stepper/review/confirmation states,
  My Bookings cards and a dark organiser sidebar.
- Public landing page; registration and login with inline validation.
- Authenticated event discovery with search (name/venue), category, date-range
  and price-range filters, sorting and pagination.
- Event details with live availability, sold-out and past-event states.
- Ticket booking with server-confirmed totals and price snapshots.
- My Bookings with status and eligible cancellation (seats restored once).
- Admin/organiser console: create, edit, delete (blocked when bookings exist)
  and add seats. Enforced on the server, not just hidden in the UI.
- No demo/mock mode: the UI always talks to the real API and shows honest
  loading, empty and error states when it cannot.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS |
| Backend | Node.js, TypeScript (strict), Express 5 in `backend/` |
| Database | PostgreSQL 16, Prisma ORM + committed migrations |
| Auth | bcrypt password hashing, JWT bearer tokens, role checks re-read from DB |
| Validation | Zod at every API boundary |
| Security | Helmet, CORS allowlist, auth rate limiting, centralized errors |
| Tests | Vitest + Supertest (backend), Vitest + Testing Library (frontend), Playwright (E2E) |
| CI | GitHub Actions: backend/frontend gates, production dependency audit, Playwright E2E with PostgreSQL |

## Architecture

```
app/ components/ lib/ hooks/     Next.js frontend (typed API client in lib/api.ts)
backend/
  src/routes/                    HTTP route definitions (auth applied here)
  src/controllers/               Thin HTTP handlers
  src/services/                  Business rules + transactions (booking, events, auth)
  src/schemas/                   Zod request validation
  src/middleware/                JWT auth, admin guard, error handling
  src/dto/                       Response mappers (password hashes can never leak)
  prisma/                        Schema, migrations, deterministic seed
  tests/unit|integration|concurrency
docs/openapi.yaml                API specification
docker-compose.yml               Local dev + test PostgreSQL
```

Key design decisions:

- **No overselling:** booking/cancellation/add-seats lock the event row
  (`SELECT ... FOR UPDATE`) inside a transaction, then check rules and mutate
  inventory. One consistent lock order (event, then booking) prevents deadlocks.
- **Money:** `NUMERIC(10,2)` + Prisma `Decimal`; API sends decimal strings.
  Booking rows snapshot ticket price and total; a DB CHECK enforces
  `totalPrice = ticketPrice * tickets`.
- **History preservation:** booking foreign keys are `RESTRICT`; deleting an
  event with bookings returns `409 EVENT_HAS_BOOKINGS`.
- **Authorization:** role is re-read from the database on every request, so
  demotion/deletion applies immediately. Registration strips unknown fields,
  so `role: "ADMIN"` in the payload is ignored.
- **Test-database safety:** integration tests refuse to run unless
  `TEST_DATABASE_URL` names a `*_test` database different from
  `DATABASE_URL`, and cleanup re-verifies `current_database()`.

## Prerequisites

- Node.js 20.19+ (22 recommended) and npm
- Docker (for local PostgreSQL) **or** any PostgreSQL 14+ instance

## Setup (Windows PowerShell)

```powershell
git clone https://github.com/Ansh-vibe/offscript-event-ticket-booking.git
cd offscript-event-ticket-booking
node --version; npm --version

# 1. Databases (dev on 5432, isolated test DB on 5433)
docker compose up -d
docker compose ps   # wait until both are "healthy"

# 2. Backend
cd backend
Copy-Item .env.example .env   # then edit .env (JWT_SECRET etc.)
npm ci
npx prisma generate
npx prisma migrate deploy
npm run db:seed               # 8 sample events; admin only if ADMIN_* set
npm run dev                   # API on http://localhost:4000
```

In a second terminal:

```powershell
cd offscript-event-ticket-booking
Copy-Item .env.example .env.local
npm ci
npm run dev                   # web on http://localhost:3000
```

Cross-platform: replace `Copy-Item` with `cp`; everything else is identical.
Without Docker, create `offscript_dev` and `offscript_test` databases in your
own PostgreSQL and point `DATABASE_URL` / `TEST_DATABASE_URL` at them.

### Environment variables

Frontend (`.env.local`, public — never put secrets here):

| Variable | Meaning |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express API, e.g. `http://localhost:4000` |

Backend (`backend/.env`, see `backend/.env.example`):

| Variable | Meaning |
| --- | --- |
| `DATABASE_URL` | Development/production PostgreSQL connection string |
| `TEST_DATABASE_URL` | Isolated test DB; name **must** end in `_test` |
| `JWT_SECRET` | At least 32 random chars (`openssl rand -hex 32`) |
| `JWT_EXPIRES_IN` | Token lifetime, default `1h` |
| `PORT` | API port, default `4000` |
| `CORS_ORIGINS` | Comma-separated browser origins, no wildcards |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Optional; only for seed/admin provisioning |

### Provisioning an administrator

There is no default admin. Either set `ADMIN_EMAIL`/`ADMIN_PASSWORD` before
`npm run db:seed`, or run:

```powershell
$env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="a-strong-password"
npm run admin:create
```

## API

Full specification: [`docs/openapi.yaml`](docs/openapi.yaml). All event and
booking routes require `Authorization: Bearer <JWT>`.

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | public |
| POST | `/api/auth/login` | public |
| POST | `/api/events` | admin |
| GET | `/api/events` | authenticated (upcoming only) |
| GET | `/api/events/search?q=&venue=&category=&from=&to=&minPrice=&maxPrice=` | authenticated |
| GET | `/api/events/:id` | authenticated |
| PUT | `/api/events/:id` | admin |
| DELETE | `/api/events/:id` | admin (409 if bookings exist) |
| POST | `/api/events/:id/book` `{ "tickets": 2 }` | authenticated |
| POST | `/api/events/:id/add-seats` `{ "seats": 50 }` | admin |
| GET | `/api/bookings/me` | authenticated |
| POST | `/api/bookings/:id/cancel` | booking owner, before event start |
| GET | `/api/health`, `/api/ready` | public |

Errors: `{ "error": { "code", "message", "details?" } }` with 400 validation,
401 unauthenticated, 403 forbidden, 404 not found, 409 conflicts
(duplicate code/email, insufficient seats, already cancelled, event started),
429 rate limited.

## Tests

```powershell
# Backend (from backend/)
npm run test:unit          # 79 unit tests, no database needed
npm run test:integration   # 29 integration + concurrency tests, real PostgreSQL
npm test                   # both
npm run test:coverage      # full suite + coverage report

# Frontend (repo root)
npm test                   # 10 unit/component tests
npm run test:e2e           # Playwright; needs both servers + seeded DB running

# Quality gates
npm run lint; npm run typecheck; npm run build          # frontend
cd backend; npm run lint; npm run typecheck; npm run build
```

Integration tests recreate the test schema from committed migrations and fail
loudly (never skip) if PostgreSQL is unavailable. See
[`docs/TEST_REPORT.md`](docs/TEST_REPORT.md) for the latest verified run.

## Screenshots

Captured from the real running app against the seeded database
(`docs/screenshots/`): landing, event discovery, event detail/booking,
My Bookings, admin console, login, booking review and confirmation.
Event photography is stored locally in `public/images/` (Unsplash source
images) so the UI does not depend on a remote image CDN at runtime.

![Landing](docs/screenshots/01-landing.png)
![Event discovery](docs/screenshots/02-events.png)
![Event detail](docs/screenshots/03-event-detail.png)
![My Bookings](docs/screenshots/04-my-bookings.png)
![Admin console](docs/screenshots/05-admin.png)
![Login](docs/screenshots/06-login.png)
![Booking review](docs/screenshots/07-booking-review.png)
![Booking confirmed](docs/screenshots/08-booking-confirmed.png)

## Deployment

Full step-by-step checklist: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

- **Frontend:** Vercel project at repo root; set `NEXT_PUBLIC_API_URL` to the
  deployed API URL.
- **Backend:** second Vercel project with root directory `backend/`
  (`backend/api/index.ts` + `backend/vercel.json` adapt Express), or any Node
  host running `npm run build && npm start`.
- **Database:** Neon (or any hosted PostgreSQL). Set `DATABASE_URL`,
  `JWT_SECRET`, `CORS_ORIGINS` (the frontend origin) in the host's secret
  settings; run `npx prisma migrate deploy` against it once; provision the
  admin with `npm run admin:create`. Never commit real credentials.

## Troubleshooting

- **Port in use:** change `PORT` (backend) or stop the process on 3000/4000.
- **Prisma can't reach DB:** check `docker compose ps` health and that
  `DATABASE_URL` matches the compose credentials/ports.
- **Integration tests refuse to run:** `TEST_DATABASE_URL` must end in
  `_test` and differ from `DATABASE_URL` — by design.
- **CORS errors in browser:** add your exact frontend origin to
  `CORS_ORIGINS` and restart the API.

## Known limitations

- Bearer token is stored in `localStorage` (documented tradeoff; no
  third-party scripts, all user content rendered as text). HttpOnly-cookie
  sessions would be the next hardening step.
- Booking quantity is capped at 10 per request.
- Past events are excluded from listing/search, so admins manage upcoming
  events only.

## My AI Usage

I used AI tools as pair-programming assistants, and I verified their output
with tests and manual runs rather than trusting it.

- **v0 (Vercel)** generated the initial Next.js frontend (pages, components,
  API client) and the first Express/Prisma backend implementation, including
  the transactional booking logic and the first unit/integration/concurrency
  tests. These were committed on the `v0/offscript-platform` branch.
- **Muse (Meta AI)** audited that code against the assessment, stood up a
  real PostgreSQL 16 instance, applied the migrations, and actually executed
  the full suite (which had previously only been reported, not run). It added
  edge-case and assessment-scenario concurrency tests, the missing seed and
  admin-provisioning scripts, build/lint configuration, frontend tests,
  Playwright E2E, GitHub Actions CI with a PostgreSQL service, the OpenAPI
  spec, Docker Compose setup, and this documentation. It also fixed real
  defects found along the way (broken backend build config, lint failures,
  a React set-state-in-effect pattern).
- **How correctness was checked:** every claim in this README and in
  `docs/TEST_REPORT.md` comes from commands actually executed against a real
  database — test counts, coverage, builds and screenshots included. Where
  something could not be verified (remote CI execution, live deployment,
  `npm audit` in the sandbox), it is explicitly marked as pending instead of
  being presented as done.
- **What I learned:** AI is fastest at scaffolding and breadth, but the
  assessment-critical properties — no overselling under concurrency, exact
  money arithmetic, authorization on every route — only became trustworthy
  once real integration tests ran against PostgreSQL. Writing the failing
  test first and reading the actual failure output caught more than reviewing
  generated code by eye.

Original AI session exports belong in [`prompts/`](prompts/README.md) as
required by the assessment.
