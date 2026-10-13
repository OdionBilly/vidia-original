# TheNollyWoodHub

A modular monolith for an African screen-talent directory: profiles, auditions, news, movies, awards, and subscriptions. Streaming playback is intentionally not in this app. When it exists, a separate media service should ask the entitlements module whether a plan and country may play a title.

## Run it

```bash
npm install
npm run db:up
npm run db:setup
npm run dev
```

The app is at http://localhost:3000. Postgres runs in Docker on port 54329.

## Demo accounts

| Email | Password | Access |
| --- | --- | --- |
| admin@thenollywoodhub.test | HubAdmin!2026 | Editorial desk, news, auditions |
| talent@thenollywoodhub.test | Talent!2026 | Talent plan, profile, can apply |
| studio@thenollywoodhub.test | Studio!2026 | Studio plan, can post auditions and see applicants |

`npm run db:seed` reloads this local data.

## Backend

HTTP API lives at `/api/v1`. Pages call the same modules in `src/server/modules`:

- `identity` — register, login, sessions, password reset
- `directory` — practitioners, ratings, comments
- `industry` — news, movies, auditions, applications, awards, guilds, history, jobs, contact
- `billing` — plans, checkout, subscriptions
- `entitlements` — what a plan is allowed to do, including the reserved `streamCatalog` flag
- `notifications` — email via Resend when `RESEND_API_KEY` is set, otherwise stored in `notifications`

Checkout stays in sandbox until `PAYSTACK_SECRET_KEY` is set. With that key, Talent and Studio send the member to Paystack, then `GET /pricing/callback` verifies the charge before the subscription becomes active. Point Paystack's webhook at `POST /api/v1/billing/webhook`. Set `APP_URL` to the public origin when the app is not on localhost.
