import { withPostgres } from "./postgres";
import { createAuth } from "./auth";

export async function getAdminSession(headers) {
  return withPostgres(async ({ db }) => {
    const auth = createAuth(db);
    const session = await auth.api.getSession({ headers });
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (!session?.user || !adminEmail) return null;
    if (session.user.email?.toLowerCase() !== adminEmail) return null;
    return session;
  });
}
