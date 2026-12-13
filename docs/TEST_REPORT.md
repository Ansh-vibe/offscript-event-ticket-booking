# Test report

Generated: 2026-12-13 (IST), local verification environment
(Node v24.22.1, PostgreSQL 16.16, real databases `offscript_dev` /
`offscript_test`; credentials not recorded here).

## Commands executed and actual results

| Command | Result |
| --- | --- |
| `backend: npx prisma migrate deploy` (dev + test DB) | PASS — `20261211211944_init` applied to both |
| `backend: npm run test:unit` | PASS — 5 files, **79 tests** |
| `backend: npm run test:integration` | PASS — 4 files, **29 tests** (16 API + 10 edge-case + 3 concurrency) |
| `backend: npm run test:coverage` | PASS — 9 files, **108 tests**, lines **93.1%**, statements 93.1%, functions 93.3%, branches 87.0% |
| `backend: npm run lint` / `typecheck` / `build` | PASS (build config was missing; added `tsconfig.build.json`) |
| `backend: npm run db:seed` + `admin:create` | PASS — 8 events upserted, admin provisioned from env |
| `frontend: npm test` | PASS — 2 files, **10 tests** (includes INR formatting) |
| `frontend: npm run lint` / `typecheck` / `build` | PASS (Next.js production build, 8 routes) |
| API smoke: `GET /api/health`, `/api/ready` | PASS — `{"status":"ok"}`, `{"status":"ready"}` |
| `npm audit` (backend) | BLOCKED — sandbox registry policy denied the audit endpoint (403). Re-run locally/CI. |
| Playwright E2E (`npm run test:e2e`) | PASS — 1 test after the purple UI redesign: register → discover → book 2 → My Bookings → cancel → admin denied, real servers + DB |
| Responsive visual QA | PASS — desktop screenshots recaptured; 390px landing/login/events checked with 0 horizontal overflow |
| GitHub Actions CI | Workflow committed (`.github/workflows/ci.yml`); remote execution not yet verified |

Skipped tests: **0**. Failed tests: **0**.

## Concurrency evidence (real PostgreSQL, parallel requests)

- 3 seats, two simultaneous 2-ticket requests (real HTTP): exactly one `201`,
  one `409`, 1 seat remains, exactly one persisted booking.
- 20 simultaneous 1-ticket requests for 5 seats: exactly 5 succeed, 15 get
  `409`, inventory ends at 0, 5 confirmed bookings persisted.
- 8 simultaneous cancels of the same booking: exactly one `200`, seats
  restored exactly once.

## Notes

- Integration tests recreate the schema from committed migrations
  (`prisma migrate reset` against the guarded `*_test` database) and fail
  rather than skip when PostgreSQL is unavailable.
- E2E used a cached Chromium via `PW_CHROMIUM_PATH` because the sandbox
  could not download Playwright's bundled browser; the test itself is
  unchanged and runs with the standard download elsewhere.
