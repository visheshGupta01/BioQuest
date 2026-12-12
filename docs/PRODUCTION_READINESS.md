# BioQuest production-readiness runbook

This repository targets a Cloudflare Worker using OpenNext, Neon PostgreSQL through Hyperdrive, R2 for media, Better Auth, and Resend.

## Deployment configuration

### Cloudflare Worker variables

Set these as Worker variables (not secrets):

- `BETTER_AUTH_URL=https://bioquestpathlabs.com`
- `ADMIN_EMAIL=<the single authorised administrator email>`
- `RESEND_FROM=BioQuest Pathlabs <notifications@bioquestpathlabs.com>`
- `R2_PUBLIC_URL=https://assets.bioquestpathlabs.com` (only if using a non-default R2 public hostname)

Set these as Worker secrets:

- `BETTER_AUTH_SECRET` (at least 32 characters; generate a fresh high-entropy value)
- `RESEND_API_KEY` (a restricted Resend API key with email-send permission)

Required bindings:

- `HYPERDRIVE` -> the intended Neon production database
- `BIOQUEST_MEDIA` -> `bioquest-media`
- `ASSETS` -> OpenNext static assets
- `WORKER_SELF_REFERENCE` -> `bioquest`
- `IMAGES` -> Cloudflare Images binding used by the image optimization path

Never put secrets in `wrangler.jsonc`, GitHub source, client-side variables, or commit messages.

## Database gate — do not skip

The current repository contains `db/schema.js` but no checked-in Drizzle migration directory, migration journal, or migration command. Do not assume the production Neon database has every table/column in this schema. Before opening the site to real traffic:

1. Take a Neon backup/branch or otherwise confirm a recoverable point-in-time restore is available.
2. Compare the live database schema against `db/schema.js` and Better Auth's required tables.
3. Create and review a versioned, non-destructive SQL migration for the exact schema delta; apply it to a staging database first.
4. Verify CRM, Better Auth, CMS, opening-hours, package/test relationship, and R2 metadata tables.
5. Confirm the existing CMS content was imported and compare package/service counts and representative records against the old source.
6. Record the rollback procedure and keep the old database/data available until post-deployment validation is complete.

Do not run a blind schema push or destructive table recreation against production.

## First administrator

The one-time `POST /api/admin/setup` bootstrap requires the `ADMIN_SETUP_SECRET` Worker secret in the `x-admin-setup-secret` header and creates an account only when the `user` table is empty. It only accepts the configured `ADMIN_EMAIL` and a 12–128 character password.

After successful bootstrap, remove `ADMIN_SETUP_SECRET` from the Worker immediately. The normal auth API blocks public sign-up routes; admin APIs additionally verify the session email against `ADMIN_EMAIL`.

## Email notifications

Both `/api/contact` and `/api/public/crm` now use `RESEND_API_KEY`, `RESEND_FROM`, and `ADMIN_EMAIL`. CRM records are saved before notification is attempted; check the JSON `emailSent` field and Worker logs when troubleshooting.

Before launch:

- Verify `bioquestpathlabs.com` (or the configured sender domain) in Resend.
- Publish the DNS records Resend requires and confirm the sender is authorised.
- Send a real test contact enquiry and a real booking request; verify both the inbox and Resend delivery logs.
- Confirm the notification recipient is the intended monitored mailbox.

## Public endpoint abuse protection

The contact endpoint's in-memory limiter is only best-effort: Worker isolates do not share its Map, and it is not a durable/global rate limiter. The booking/enquiry endpoint also needs edge-level throttling. Configure Cloudflare WAF/rate-limiting rules for `POST /api/contact` and `POST /api/public/crm` (for example, per client IP with a challenge/block action after a conservative burst). Do not treat the in-process Map or honeypot as the production abuse-control boundary.

## Media

- Confirm the `BIOQUEST_MEDIA` binding points to the production bucket and `assets.bioquestpathlabs.com` resolves to the intended public R2/custom-domain endpoint.
- Upload one valid JPG, PNG, WebP, and AVIF image; invalid/mismatched image bytes should be rejected.
- Verify optimized URLs return the expected image and correct content type.
- Keep Cloudinary originals until the migration endpoint reports zero remaining Cloudinary URLs and a sample of migrated images has been checked.
- Confirm the bucket/domain cache policy and that private/original objects are not accidentally exposed if any are intended to be private.

## Release and smoke-test checklist

- Wait for the GitHub Actions `Production build` workflow to pass on the exact commit being deployed.
- Deploy the Worker only after the database gate above is complete.
- Confirm `/`, `/services`, `/health-packages`, `/about`, and `/contact` return successfully on the custom domain.
- Confirm `/admin` redirects unauthenticated visitors to login; verify login, session persistence, logout, and denial of a non-admin account.
- Verify admin CMS read/write and public content refresh after a change.
- Submit a test enquiry through the contact form and a test booking; verify each is stored once in CRM and email delivery is successful.
- Upload an image in admin and verify it renders on the public site.
- Check mobile layout, keyboard-only navigation, labels, focus visibility, contrast, reduced motion, and touch targets.
- Run Lighthouse on mobile and desktop; record LCP, INP, CLS, accessibility, SEO, and best-practices results.
- Inspect production response headers for static assets and video caching; do not assume `public/_headers` is applied by the OpenNext Worker until verified.
- Check Worker error logs and Neon connection/query metrics after the smoke tests.

## Credentials exposed during development

If a Better Auth secret or Resend API key has ever been pasted into chat, a terminal screenshot, or a public repository, treat it as compromised. Revoke/rotate it and update the Worker secret. Rotating `BETTER_AUTH_SECRET` invalidates existing sessions, so do it deliberately and then sign in again.

## Current verification boundary

GitHub Actions has been added to run `npm ci` and `npm run build:cloudflare` on pushes and pull requests. A green workflow, live email delivery, production database state, DNS, backups, Cloudflare WAF rules, and browser/Lighthouse checks must still be confirmed from their respective services; repository changes alone cannot prove them.
