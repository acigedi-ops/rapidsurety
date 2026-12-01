# Rapid Surety

Website, online bond application, and three portals for Rapid Surety:

- **Public site** (`app/(site)`): home, bond finder, one SEO page per bond (`/wa/<slug>`), Learn, Washington guide, contact, partner signup, privacy, terms. Pages are pre-rendered with unique titles, descriptions, canonical URLs and schema.org data.
- **Application** (`/get-quote`): 5-step form. Saves progress in the browser (never SSN/DOB). `?bond=<slug>` preselects a bond; `?agency=<slug>` credits a partner agency.
- **Admin portal** (`/portal`, role `admin`): every application, quotes, documents, bond and filing details, partner agencies, admins.
- **Agency portal** (`/portal`, role `agency`): only that agency's applications, their client application link, submit on a client's behalf.
- **Client portal** (`/account`): one-time code login by email or text; status timeline, quotes (accept online), filing confirmation, document downloads.

## Stack

Next.js 16 (App Router) · PostgreSQL · plain CSS. Email via Resend and texts via Twilio when their keys are set; otherwise messages are written to the server log.

## Run locally

```bash
cp .env.example .env.local   # fill DATABASE_URL, SESSION_SECRET, DATA_ENCRYPTION_KEY
npm install
npm run db:migrate
npm run user:create admin you@example.com "Your Name"   # prints a temporary password
npm run dev
```

## Deploy (Render)

`render.yaml` creates the web service and a Postgres database. `npm start` applies the schema on every boot, then starts the server. Set `DATA_ENCRYPTION_KEY` once (`openssl rand -hex 32`) and never change it: it encrypts SSNs and dates of birth.

After the first deploy, open the service's Shell and run `npm run user:create admin <email> "<name>"` to create the first admin.

## Business details

Phone, hours, license number, address and other details live in `lib/site.ts`. Empty values are hidden. **Fill `licenseNumber` and confirm `hours` before launch.** The bond catalog is `lib/bonds.ts`.

## Security notes

- SSNs and dates of birth are AES-256-GCM encrypted in `applications.sensitive`; only admins can reveal them, and each reveal is logged on the application's activity.
- Staff passwords are bcrypt-hashed; sessions are random tokens stored hashed, in httpOnly cookies.
- Agency users are scoped to their own agency's records in every query.
- Client login codes are hashed, expire in 10 minutes, allow 5 attempts, and are rate-limited.

## Roadmap (not built yet)

Stripe payment links and Dropbox Sign e-signature on the quote page, renewal reminders, two-way texting inbox, commission statements, 2-factor for staff, instant pricing for notary bonds.

### First admin without a shell
If the host has no shell, set `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_NAME` and `BOOTSTRAP_ADMIN_PASSWORD_HASH`
(a bcrypt hash) on the web service. The next start creates that admin only if no admin exists yet. Remove the
variables after the first sign-in.

### Search indexing
Robots and an `X-Robots-Tag` header block all indexing until `ALLOW_INDEXING=true`. Set it, and `SITE_URL=https://rapidsurety.com`,
only after the domain points at this app.
