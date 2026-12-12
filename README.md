# TheNollyWoodHub

A modular monolith for Nigeria's screen-talent directory: profiles, auditions, news, movies, awards, and subscriptions. Members can join as practitioners or fans. Practitioners can manage profiles, upload profile photos and video reels, and apply to auditions; Producer and Casting Director practitioners can also post calls and review applicants. Fans can rate, like, comment on, and share profiles. Signup collects a Nigerian state.

## Run it

```bash
npm install
npm run db:up
npm run db:setup
npm run dev
```

The app is at http://localhost:3000. Postgres runs in Docker on port 54329.
For an existing database, run `npm run db:migrate` to apply schema migrations without reloading seed data.

## Demo accounts

| Email | Password | Access |
| --- | --- | --- |
| admin@thenollywoodhub.test | HubAdmin!2026 | Editorial desk, news, auditions |
| talent@thenollywoodhub.test | Talent!2026 | Talent plan, profile, can apply |
| studio@thenollywoodhub.test | Studio!2026 | Studio plan, can post auditions and see applicants |

`npm run db:seed` reloads this local data.

## Backend

HTTP API lives at `/api/v1`. Pages call the same modules in `src/server/modules`:

- `identity` — register, email verification, login, sessions, password reset
- `directory` — practitioners, ratings, comments
- `industry` — news, movies, auditions, applications, awards, guilds, history, jobs, contact
- `billing` — plans, checkout, subscriptions
- `entitlements` — what a plan is allowed to do, including the reserved `streamCatalog` flag
- `notifications` — email via Resend when `RESEND_API_KEY` is set, otherwise stored in `notifications`

New accounts must verify their email before signing in. Verification links expire after 24 hours; users can request a replacement at `/verify-email`. Set `RESEND_API_KEY` and `APP_URL` for production email delivery and correct verification links. In development, the signup form shows a local verification link when email delivery is not configured.

Admins can search and edit practitioner profiles under `/admin/practitioners`, including public contact details, additional roles, notable works, profile photos, and video reels. Photo and video uploads use the existing Cloudflare R2 configuration.

Checkout stays in sandbox until `PAYSTACK_SECRET_KEY` is set. With that key, Talent and Studio send the member to Paystack, then `GET /pricing/callback` verifies the charge before the subscription becomes active. Point Paystack's webhook at `POST /api/v1/billing/webhook`. Set `APP_URL` to the public origin when the app is not on localhost.

### Profile media

Profile photos and video reels upload directly from the browser to Cloudflare R2 using short-lived signed URLs. Configure `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, and `R2_PUBLIC_URL` in the app environment. `R2_PUBLIC_URL` must be the bucket's public `r2.dev` URL or a custom domain so public profiles can display uploaded media.

Configure the R2 bucket CORS policy to allow your app origin (for local development, `http://localhost:3000`), the `PUT`, `GET`, and `HEAD` methods, and the `Content-Type` request header. Uploads accept JPEG, PNG, or WebP profile photos up to 5 MB, and MP4, WebM, or MOV reels up to 100 MB.
