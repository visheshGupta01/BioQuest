# BioQuest administrator authentication

BioQuest uses Better Auth with the MongoDB Atlas database already used by the CMS. There is one administrator account; public sign-up is blocked by the auth route.

## 1. Install dependencies

After pulling this branch, run:

```bash
npm install
```

This installs Better Auth, its MongoDB adapter and the MongoDB Node.js driver. Commit the generated package-lock.json if the project uses npm lockfiles.

## 2. Configure environment variables

Create `.env.local` in the project root. Do not commit it.

```env
MONGODB_URI="YOUR_ROTATED_MONGODB_ATLAS_URI"
BETTER_AUTH_SECRET="YOUR_RANDOM_SECRET"
BETTER_AUTH_URL="http://localhost:3000"
ADMIN_EMAIL="the-admin-email@example.com"
ADMIN_SETUP_SECRET="A_DIFFERENT_RANDOM_SECRET"
```

Generate two independent secrets:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Use one value for `BETTER_AUTH_SECRET` and another for `ADMIN_SETUP_SECRET`. Set `BETTER_AUTH_URL` to the exact deployed origin in production (for example, your HTTPS domain).

**Credential safety:** a MongoDB password was previously pasted into a chat. Treat it as compromised: rotate that database user's password in Atlas and use only the new connection string.

## 3. Create the first administrator (one time)

Start the app, then call the protected bootstrap endpoint once. The email must exactly match `ADMIN_EMAIL`. Use a password of at least 12 characters.

Example using curl:

```bash
curl -X POST http://localhost:3000/api/admin/setup \
  -H "Content-Type: application/json" \
  -H "x-admin-setup-secret: YOUR_ADMIN_SETUP_SECRET" \
  -d '{"name":"BioQuest Admin","email":"the-admin-email@example.com","password":"USE_A_UNIQUE_LONG_PASSWORD"}'
```

A successful response confirms the account was created. The endpoint refuses to create an account once any Better Auth user exists.

**Immediately remove `ADMIN_SETUP_SECRET` from `.env.local` and from your deployment environment after setup.** Restart/redeploy the app. Do not share the setup secret or administrator password.

## 4. Sign in

Open:

- Local: `http://localhost:3000/admin/login`
- Production: `https://YOUR_DOMAIN/admin/login`

The dashboard route checks the server-side Better Auth session and the configured `ADMIN_EMAIL`. CMS writes also verify this session on the server. The browser never receives a database password or privileged API token.

## 5. Deployment checklist

- Set `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` and `ADMIN_EMAIL` in the deployment platform's server environment.
- Do not set `ADMIN_SETUP_SECRET` after initial provisioning.
- Keep `MONGODB_URI` and all auth secrets out of `NEXT_PUBLIC_*` variables.
- Restrict Atlas network access to the deployment environment where practical.
- Use HTTPS in production.
- Do not expose the admin dashboard publicly until the deployed environment variables are configured.

## Current scope

Authentication, session validation, sign-out, the protected admin route and protected CMS write endpoint are scaffolded. The CMS editor still saves only local preview state; wiring its fields to MongoDB and implementing separate draft/published revisions is a subsequent task. No live database connection or production login has been tested from this repository integration.
