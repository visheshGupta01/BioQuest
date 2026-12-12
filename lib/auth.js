import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import * as schema from "../db/schema";

/**
 * Build Better Auth only after the request-scoped database and runtime bindings
 * are available. Importing this module never reads deployment configuration.
 */
export function createAuth(db, runtimeEnv = {}) {
  const secret = runtimeEnv.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET;
  const baseURL = runtimeEnv.BETTER_AUTH_URL || process.env.BETTER_AUTH_URL || undefined;
  const configuredOrigins = runtimeEnv.BETTER_AUTH_TRUSTED_ORIGINS || process.env.BETTER_AUTH_TRUSTED_ORIGINS || "";

  // Explicitly allow configured application origins and the actual Worker request
  // origin. This supports the production custom domain and its workers.dev host
  // without trusting arbitrary wildcard domains or disabling origin protection.
  const trustedOrigins = (request) => {
    const origins = new Set();

    if (baseURL) {
      try {
        origins.add(new URL(baseURL).origin);
      } catch {
        throw new Error("BETTER_AUTH_URL must be a valid absolute URL.");
      }
    }

    for (const value of String(configuredOrigins).split(",")) {
      const candidate = value.trim();
      if (!candidate) continue;
      if (candidate.includes("*")) {
        origins.add(candidate);
        continue;
      }
      try {
        origins.add(new URL(candidate).origin);
      } catch {
        throw new Error("BETTER_AUTH_TRUSTED_ORIGINS must contain valid origins separated by commas.");
      }
    }

    if (request?.url) {
      try {
        origins.add(new URL(request.url).origin);
      } catch {
        // Ignore malformed request URLs; Better Auth will reject untrusted origins.
      }
    }

    return [...origins];
  };

  if (typeof secret !== "string" || secret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be configured and at least 32 characters.");
  }

  return betterAuth({
    appName: "BioQuest CMS",
    ...(baseURL ? { baseURL } : {}),
    trustedOrigins,
    secret,
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: false,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      revokeSessionsOnPasswordReset: true,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
    advanced: {
      database: { joins: false },
    },
  });
}
