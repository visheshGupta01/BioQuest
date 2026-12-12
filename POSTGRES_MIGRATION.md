# BioQuest PostgreSQL migration

Target architecture: Neon PostgreSQL + Cloudflare Hyperdrive + Drizzle ORM + Better Auth Drizzle adapter. Cloudflare R2 remains the image store.

## Safety
- This work is isolated on `migration/neon-postgres-hyperdrive`.
- Do not merge or change production environment variables until the migration is tested.
- Keep MongoDB Atlas intact as the rollback source until production cutover is confirmed.
- Never commit Neon connection strings, Hyperdrive IDs, Better Auth secrets, or admin credentials.

## Data model
- `user`, `session`, `account`, `verification`: Better Auth PostgreSQL tables.
- `crm_customers`, `crm_enquiries`, `crm_bookings`, `crm_activities`: CRM tables.
- `site_content`: one JSONB document keyed by `global`; all existing website sections remain inside this JSON object.
- Image binaries remain in R2. Only image URLs and R2 object keys are stored in `site_content`.

## Provisioning steps (account-owner action)
1. Create a Neon project in the client's preferred region.
2. Create a Cloudflare Hyperdrive configuration targeting the Neon Postgres connection string.
3. Add the Hyperdrive binding named `HYPERDRIVE` to the Worker.
4. Add `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `ADMIN_EMAIL` to the preview Worker environment. Do not add `MONGODB_URI` to the migration preview.
5. Apply `drizzle/0001_initial_postgres.sql` to the new Neon database.
6. Keep the current production Worker and MongoDB variables unchanged.

## Remaining implementation and validation
- Add Drizzle/pg/Better Auth dependencies and regenerate `package-lock.json` with npm.
- Configure a request-scoped PostgreSQL client using `env.HYPERDRIVE.connectionString`; do not cache a live `pg` client or pool globally in the Worker.
- Switch Better Auth to `drizzleAdapter` with the four auth tables.
- Rewrite the admin CRM, public CRM, contact, site-content, upload, migration, and admin-bootstrap routes to use Drizzle.
- Export MongoDB data and import it into Neon with a repeatable, idempotent migration script. Preserve Mongo ObjectId-to-UUID relationships through a mapping table/file.
- Verify all admin CRUD flows, public enquiry/booking submission, session login, R2 upload metadata updates, and content rendering on a Cloudflare preview.
- Only then create a production cutover PR. Existing MongoDB data must remain untouched until acceptance.

## Important
The SQL schema is the migration baseline, not proof that the application has been migrated. Do not point production at Neon until the remaining implementation and tests are complete.
