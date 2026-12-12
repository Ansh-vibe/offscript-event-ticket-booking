# Implementation status

Last verified: 2026-12-13 (local, PostgreSQL 16)

## Verified working
- Backend: 79 unit + 29 integration/concurrency tests pass against real
  PostgreSQL (`offscript_test`); 108 total, 93.1% line coverage.
- Concurrency: 3 seats / two concurrent 2-ticket requests → exactly one
  succeeds, 1 seat remains. 20×1-ticket race for 5 seats → exactly 5 bookings.
  Concurrent double-cancel restores seats exactly once.
- Frontend: purple photo-led redesign (landing, auth, discovery, detail,
  booking review/confirmation, My Bookings, organiser dashboard); typecheck,
  lint, production build, 10 unit/component tests and Playwright E2E pass.
  Desktop screenshots recaptured; 390px mobile QA has 0 horizontal overflow.
- Migrations apply cleanly to dev and test databases; seed + admin
  provisioning verified locally.

## Pending / manual
- Original AI session exports in `prompts/` (see prompts/README.md).
- Push this branch and open/merge the PR (no GitHub credentials in the
  verification environment).
- Remote CI execution (workflow committed, not yet run on GitHub).
- Live deployment (Vercel frontend + backend project + Neon) — config ready,
  credentials required. See README "Deployment".
- `npm audit` could not run in the verification environment (registry policy
  blocked the audit endpoint); run it locally/CI and record results.
