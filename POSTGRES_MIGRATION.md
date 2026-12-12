# BioQuest PostgreSQL migration

Target architecture: Neon PostgreSQL + Cloudflare Hyperdrive + Drizzle ORM + Better Auth Drizzle adapter. Cloudflare R2 remains the image store.

## Implemented on this branch

- Request-scoped PostgreSQL clients created from `env.HYPERDRIVE.connectionString`; no live database client or pool is cached globally in the Worker.
- Better Auth and admin identity are constructed from Cloudflare runtime bindings inside request handlers. Importing database/auth modules does not read required secrets or initialize a database connection.
- R2 public URL and contact email settings are resolved from runtime bindings inside request handlers, with local `process.env` fallback only inside helper/request functions.
- Better Auth uses the Drizzle PostgreSQL adapter. Public sign-up is blocked by the auth route; the private one-time setup endpoint provisions the first administrator.
- Admin authentication/session checks use PostgreSQL.
- Admin and public site-content APIs read/write the `site_content.content` JSONB document.
- Admin CRM, public enquiry/booking submission, and contact form persistence use PostgreSQL.
- R2 upload metadata and the Cloudinary-to-R2 migration update PostgreSQL JSONB. Image binaries remain in R2.
- PostgreSQL schema and SQL baseline are in `db/schema.js` and `drizzle/0001_initial_postgres.sql`.

## Database model

- `user`, `session`, `account`, `verification`: Better Auth PostgreSQL tables.
- `crm_customers`, `crm_enquiries`, `crm_bookings`, `crm_activities`: CRM tables.
- `site_content`: one JSONB document keyed by `global`; website sections are stored inside this object.
- Image binaries remain in R2. Only image URLs and R2 object keys are stored in `site_content`.

## Setup on the migration branch

1. The Neon SQL baseline was applied successfully by the project owner. If recreating the database, run `drizzle/0001_initial_postgres.sql` in the Neon SQL editor.
2. Confirm the Cloudflare Worker has a Hyperdrive binding named `HYPERDRIVE` using the existing configuration ID in `wrangler.jsonc`.
3. From the project root, run `npm install` once. This resolves `pg`, `drizzle-orm`, and `@better-auth/drizzle-adapter` and regenerates `package-lock.json`. Commit both `package.json` and the regenerated lockfile before running a clean install or deploying.
4. Configure Worker secrets/variables: `BETTER_AUTH_SECRET` (at least 32 characters), `BETTER_AUTH_URL`, `ADMIN_EMAIL`, `ADMIN_SETUP_SECRET`, `RESEND_API_KEY`, and `RESEND_FROM_EMAIL` as needed. Do not paste secrets into GitHub or chat. The database password remains managed by Hyperdrive.
5. Keep the existing R2 binding `BIOQUEST_MEDIA` and public image-domain configuration.
6. Run `npm run build:cloudflare`, then deploy a preview Worker and test it before using it as the development environment.

## First administrator

After the preview Worker has the PostgreSQL schema and secrets configured, call `POST /api/admin/setup` with the `x-admin-setup-secret` header and JSON body containing `name`, `email` (must match `ADMIN_EMAIL`), and a 12–128 character `password`. After successful creation, remove `ADMIN_SETUP_SECRET` from the Worker environment and sign in normally.

## Data reset / no MongoDB import

This development migration intentionally does not import MongoDB records. The Neon database is treated as a fresh development database: create the admin account again, and re-enter any site content or CRM records that you want to keep. Existing R2 images are not deleted; existing R2 object URLs remain usable.

## Verification checklist

- [ ] `npm install` completed and the regenerated lockfile is committed.
- [ ] `npm run build:cloudflare` passes.
- [ ] Admin setup creates the first account and sign-in/session persistence works.
- [ ] Public sign-up requests return 403.
- [ ] Admin site content loads, saves, and appears on the public website.
- [ ] Public enquiry and booking forms create CRM records.
- [ ] Admin CRM lists, creates, updates, adds notes, and reschedules records.
- [ ] Contact form stores the enquiry and sends its Resend notification.
- [ ] R2 uploads save image URLs and keys into PostgreSQL JSONB.
- [ ] Cloudinary-to-R2 migration updates JSONB correctly.
- [ ] No application route still imports MongoDB/Mongoose.

## Important

The source conversion has been committed to this branch, but a successful dependency install, Cloudflare build, and preview test have not yet been performed from this environment. Do not treat the migration as runtime-verified until the checklist is complete.
