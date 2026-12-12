import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { withPostgres } from "../../../../lib/postgres";
import { createAuth } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

async function handle(request, method) {
  const pathname = new URL(request.url).pathname;
  if (pathname.endsWith("/sign-up/email") || pathname.endsWith("/sign-up/username")) {
    return NextResponse.json(
      { message: "Administrator accounts are provisioned privately." },
      { status: 403 }
    );
  }

  try {
    return await withPostgres(async ({ db, env }) => {
      const auth = createAuth(db, env);
      const handlers = toNextJsHandler(auth);
      // Keep the request-scoped PostgreSQL client alive until Better Auth has
      // completed its database work and produced the HTTP response.
      return await handlers[method](request);
    });
  } catch (error) {
    console.error("Better Auth PostgreSQL request failed:", error);
    return NextResponse.json(
      { message: "Authentication service is temporarily unavailable. Check the Hyperdrive binding and auth configuration." },
      { status: 503 }
    );
  }
}

export const GET = (request) => handle(request, "GET");
export const POST = (request) => handle(request, "POST");
