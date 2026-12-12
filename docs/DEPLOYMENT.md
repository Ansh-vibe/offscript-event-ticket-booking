# OFFSCRIPT deployment checklist

This checklist deploys the real full-stack application. It does not use a
demo mode or mock data.

## 1. Database (Neon PostgreSQL)

1. Create a Neon project and database for OFFSCRIPT.
2. Copy the pooled PostgreSQL connection string for the backend
   `DATABASE_URL`. Keep `sslmode=require` if Neon provides it.
3. Do not reuse the production database as `TEST_DATABASE_URL`. Integration
   tests require a separate database whose name ends in `_test`.

## 2. Backend (Vercel project rooted at `backend/`)

Create a Vercel project from the same GitHub repository and set its root
directory to `backend`.

Environment variables:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Neon pooled PostgreSQL URL |
| `JWT_SECRET` | At least 32 random characters |
| `JWT_EXPIRES_IN` | `1h` |
| `CORS_ORIGINS` | Exact frontend origin, for example `https://offscript.example.com` |
| `NODE_ENV` | `production` |

Before the first production traffic, run migrations against Neon from a
trusted machine:

```bash
cd backend
DATABASE_URL="<neon-url>" npx prisma migrate deploy
DATABASE_URL="<neon-url>" ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="<strong-password>" npm run admin:create
DATABASE_URL="<neon-url>" npm run db:seed
```

Seed only if the sample catalogue is wanted in production. Admin provisioning
is explicit; there is no default administrator.

Verify:

```bash
curl https://<backend-domain>/api/health
curl https://<backend-domain>/api/ready
```

Expected responses are `{"status":"ok"}` and `{"status":"ready"}`.

## 3. Frontend (Vercel project at repository root)

Create a second Vercel project from the same repository with the root
directory left at the repository root.

Environment variable:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend origin, for example `https://offscript-api.example.com` |

`NEXT_PUBLIC_API_URL` is embedded at build time, so redeploy the frontend
after changing it. Then update backend `CORS_ORIGINS` to the exact frontend
origin and redeploy/restart the backend if needed.

## 4. Production smoke test

1. Open the landing page and confirm the hero/search render.
2. Register a new attendee account.
3. Open Events and confirm seeded/published events load from the API.
4. Open an event, choose 2 tickets, review and confirm the booking.
5. Confirm the booking appears in My Bookings as Confirmed.
6. Cancel it and confirm seats are restored.
7. Sign in as admin and confirm Organiser Dashboard loads.
8. Sign in as a normal user and confirm `/admin` shows Access Denied.
9. Check backend `/api/health` and `/api/ready` again.

## 5. Rollback

- Frontend/backend: redeploy the previous successful Vercel deployment.
- Database: do not roll back migrations blindly. Restore from a Neon backup
  or branch only after checking whether bookings were written after deploy.
- Secrets: rotate `JWT_SECRET` if it was exposed; existing tokens will stop
  working and users must sign in again.
