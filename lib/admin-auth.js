import { withPostgres } from "./postgres";
import { createAuth } from "./auth";

export async function getAdminSession(headers) {
  return withPostgres(async ({ db, env }) => {
    const auth = createAuth(db, env);
    const session = await auth.api.getSession({ headers });
    const adminEmail = (env.ADMIN_EMAIL || process.env.ADMIN_EMAIL || "").trim().toLowerCase();

    if (!session?.user || !adminEmail) return null;
    if (session.user.email?.toLowerCase() !== adminEmail) return null;
    return session;
  });
}
