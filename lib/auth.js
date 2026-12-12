import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import * as schema from "../db/schema";

/**
 * Build Better Auth only after the request-scoped database and runtime bindings
 * are available. Importing this module never reads deployment configuration.
 */
export function createAuth(db, runtimeEnv = {}) {
  const secret = runtimeEnv.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET;
  const baseURL = runtimeEnv.BETTER_AUTH_URL || process.env.BETTER_AUTH_URL || "http://localhost:3000";
  const configuredOrigins = runtimeEnv.BETTER_AUTH_TRUSTED_ORIGINS || process.env.BETTER_AUTH_TRUSTED_ORIGINS || "";
  const trustedOrigins = [...new Set([
    baseURL,
    ...String(configuredOrigins).split(",").map((origin) => origin.trim()).filter(Boolean),
  ])];

  if (typeof secret !== "string" || secret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be configured and at least 32 characters.");
  }

  return betterAuth({
    appName: "BioQuest CMS",
    baseURL,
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
