# BioQuest CMS content workflow

The homepage CMS stores an editable draft separately from the public version.

## Data model

The `CmsContent` document with key `homepage` contains:

- `draftSections`: the latest administrator edits.
- `publishedSections`: the version served to public visitors.
- `publishedAt` and `publishedBy`: publication metadata.

The older `sections` field is retained for backward compatibility with the first CMS draft. Existing documents are read without requiring a manual migration.

## API

- `GET /api/cms/content`: public read; returns only published content.
- `GET /api/cms/content/admin`: authenticated administrator read; returns draft and published versions.
- `PUT /api/cms/content` with `{ "action": "saveDraft", "sections": { ... } }`: saves edits without changing the live site.
- `PUT /api/cms/content` with `{ "action": "publish" }`: copies the saved draft to the published version.

All writes and administrator reads require the authenticated administrator session. Public reads never return draft data.

## Homepage integration

The homepage reads the published content server-side. The Hero section uses the published `hero` fields and the homepage metadata uses the published `seo` fields. If the database is unavailable or no CMS content has been published, built-in homepage copy and metadata remain in use.

Supported Hero fields: `eyebrow`, `heading`, `description`, `primaryLabel`, `primaryHref`, `secondaryLabel`, `secondaryHref`, `image`, `imageAlt`, `trustLine`, and `trustSubline`.

Supported SEO fields: `title`, `description`, and `keywords`.

The About and Contact editors are retained in the dashboard data structure but are not yet wired to visible homepage components. They should not be considered live until their corresponding sections are connected.

## Local setup and verification

1. Set a valid rotated `MONGODB_URI` in `.env.local`.
2. Run `npm install` to install the Better Auth, MongoDB and Mongoose dependencies.
3. Run `npm run dev` and sign in at `/admin/login`.
4. Edit the Hero or SEO fields and select **Save draft**.
5. Confirm the public homepage has not changed.
6. Select **Publish** and reload the homepage to verify the published Hero and metadata.
7. Sign out and confirm the administrator API rejects unauthenticated requests.

Do not commit `.env.local`, MongoDB credentials, or setup secrets. Do not publish sample patient feedback as genuine reviews.
