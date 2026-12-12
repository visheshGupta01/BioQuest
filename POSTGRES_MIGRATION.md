# BioQuest PostgreSQL migration

Target architecture: Neon PostgreSQL + Cloudflare Hyperdrive + Drizzle ORM + Better Auth Drizzle adapter. Cloudflare R2 remains the image store.

## Implemented on this branch

- Request-scoped PostgreSQL clients created from `env.HYPERDRIVE.connectionString`.
- Better Auth uses the Drizzle PostgreSQL adapter. Public sign-up is blocked; the private one-time setup endpoint provisions the first administrator.
- Admin authentication/session checks use PostgreSQL.
- CMS data is stored in dedicated relational tables with typed columns and foreign keys. The API preserves the existing content response shape for the public website and admin UI.
- Health package tests and diagnostic-service tests use many-to-many join tables. Package services use a dedicated relationship table.
- Contact details and the two opening-hour schedules use fixed tables/columns.
- Package comparison settings, custom rows, and per-package values use dedicated tables.
- Reviews, trust metrics, gallery images, slideshow images, and homepage features each have their own tables.
- R2 image metadata is updated directly on the matching relational record. Image binaries remain in R2.
- The previous `site_content` JSONB row is retained only as a one-time import source for existing Neon CMS content; the live CMS read/write path no longer stores new edits there.
- CRM tables remain separate and unchanged.

## Database model

- `user`, `session`, `account`, `verification`: Better Auth.
- `crm_customers`, `crm_enquiries`, `crm_bookings`, `crm_activities`: CRM.
- `health_packages`, `services`, `health_tests`, `health_service_catalog`: core catalogue.
- `package_tests`, `service_tests`, `package_service_items`: catalogue relationships.
- `site_contact`, `opening_hours`: contact and schedule.
- `reviews`, `trust_stats`, `about_gallery`, `slideshow_images`, `why_choose_features`: individual CMS sections.
- `package_table_settings`, `package_table_rows`, `package_table_values`: comparison table.
- `site_content`: legacy JSONB import source only. It is not used for new CMS saves.

## Setup on the migration branch

1. The Neon baseline `drizzle/0001_initial_postgres.sql` was previously applied. **Now run `drizzle/0002_structured_cms.sql` in the Neon SQL Editor** before deploying this branch. This creates the relational CMS tables. Do not drop `site_content`; the first CMS request checks it and imports any existing Neon CMS document into the new tables once.
2. Confirm the Cloudflare Worker has a Hyperdrive binding named `HYPERDRIVE` using the existing configuration ID in `wrangler.jsonc`, including the preview binding.
3. From the project root, run `npm install` if dependencies or lockfile changed, then `npm ci` to verify the lockfile.
4. Configure Worker secrets/variables: `BETTER_AUTH_SECRET` (at least 32 characters), `BETTER_AUTH_URL`, `ADMIN_EMAIL`, `ADMIN_SETUP_SECRET`, and Resend variables as needed. Keep secrets out of GitHub and chat.
5. Keep the existing R2 binding `BIOQUEST_MEDIA` and public image-domain configuration.
6. Run `npm run build:cloudflare`, deploy a preview Worker, and test it before using it as the development environment.

## First administrator

After the preview Worker has the PostgreSQL schema and secrets configured, call `POST /api/admin/setup` with the `x-admin-setup-secret` header and JSON body containing `name`, `email` (must match `ADMIN_EMAIL`), and a 12–128 character `password`. After successful creation, remove `ADMIN_SETUP_SECRET` and sign in normally.

## Data handling

- No MongoDB data is imported.
- Existing Neon JSONB CMS content, if present, is imported once into relational tables on the first CMS read. The legacy JSONB row remains for rollback until the relational migration is verified.
- CRM data remains in its existing PostgreSQL tables.
- Existing R2 objects are not deleted.

## Verification checklist

- [ ] Run `drizzle/0002_structured_cms.sql` in Neon.
- [ ] `npm ci` completes.
- [ ] `npm run build:cloudflare` passes.
- [ ] Admin sign-in and session persistence work.
- [ ] Admin content loads and saves through relational tables.
- [ ] Packages, tests, services, package relationships, reviews, contact, hours, metrics, gallery, and slideshow persist after refresh.
- [ ] R2 uploads update the correct relational row.
- [ ] Public content renders correctly.
- [ ] Contact and CRM flows continue to work.
- [ ] Cloudinary-to-R2 migration works against the relational records.

## Important

The code changes are committed to `migration/neon-postgres-hyperdrive`. A dependency install, Cloudflare build, and deployed preview test have not been run from this environment. Do not merge to production until the checklist is complete.
