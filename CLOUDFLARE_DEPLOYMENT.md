# Cloudflare deployment configuration

This project is deployed as a Next.js application on Cloudflare Workers through OpenNext.

## Production deployment

Install the exact dependencies from the lockfile and deploy with:

```bash
npm ci
npm run deploy
```

The deploy script runs the OpenNext Cloudflare build and then deploys the generated Worker. For Cloudflare Workers Builds, use:

- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`

Use the Wrangler configuration in `wrangler.jsonc` as the source of truth. Do not add a second Wrangler configuration file.

## Cloudflare resources

The production Worker expects these bindings:

| Binding | Resource |
| --- | --- |
| `HYPERDRIVE` | Neon PostgreSQL through Hyperdrive |
| `BIOQUEST_MEDIA` | R2 bucket `bioquest-media` |
| `IMAGES` | Cloudflare Images binding |
| `ASSETS` | OpenNext-generated static assets |
| `WORKER_SELF_REFERENCE` | The deployed `bioquest` Worker |

The Hyperdrive ID in `wrangler.jsonc` is the existing production configuration. Its `remote: true` setting lets local Wrangler/OpenNext platform emulation use the deployed Hyperdrive binding, avoiding a local PostgreSQL connection string. Local requests using this setting reach the configured Neon database; do not use local development or preview forms to create test records in production.

## Required Worker variables and secrets

Configure these in the Cloudflare Worker environment. Do not commit secret values.

| Name | Type | Purpose |
| --- | --- | --- |
| `BETTER_AUTH_URL` | Variable | Canonical application origin, e.g. `https://your-domain.com` (origin only; no path) |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Variable | Optional comma-separated list of additional exact application origins |
| `ADMIN_EMAIL` | Variable | Email address allowed to access the admin panel |
| `BETTER_AUTH_SECRET` | Secret | Random secret of at least 32 characters |
| `R2_PUBLIC_URL` | Variable (optional) | Public R2 custom domain; defaults to `https://assets.bioquestpathlabs.com` |

Set `BETTER_AUTH_URL` to the actual canonical domain used by the website. Add any additional real app origins (such as a `www` alias) to `BETTER_AUTH_TRUSTED_ORIGINS`. Do not use broad wildcard origins. The auth code also allows the actual request origin, so a legitimate Worker hostname can be used during controlled testing without disabling origin checks.

## Database setup

Apply the SQL migrations to the Neon database connected to the production Hyperdrive configuration, in this order:

1. `drizzle/0001_initial_postgres.sql`
2. `drizzle/0002_structured_cms.sql`

`drizzle/0003_sample_cms_seed.sql` is optional development/sample content only. Do not run it against a live client database unless sample records are explicitly wanted; it replaces CMS content tables.

The migration SQL is not automatically applied by the Worker deployment. Verify the tables exist before enabling the admin panel.

## Worker Previews and staging

The `previews` block is intentionally empty. Cloudflare Previews do not inherit production bindings, and pointing a preview at the production Hyperdrive or media bucket risks changing live client data.

Before enabling Worker Previews, create a separate staging Neon database, a separate Hyperdrive configuration, and a separate R2 bucket. Then add those staging-only bindings under `previews`. Until then, use production deployment only; do not treat a preview URL as a fully configured staging environment.

## Local development

- `npm run dev` starts the regular Next.js development server.
- `npm run build:cloudflare` creates the Cloudflare-compatible build.
- `npm run deploy` builds and deploys to Cloudflare.
- `npm run cf-typegen` regenerates `cloudflare-env.d.ts` from Wrangler bindings.

Because the current Hyperdrive binding is configured as remote, local Worker-runtime testing can reach the production database. Use a staging Hyperdrive configuration before testing writes.
