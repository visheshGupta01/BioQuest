import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { auth, ensureAuthMongoConnection } from "../../../../lib/auth";

const handlers = toNextJsHandler(auth);

async function guardPublicSignUp(request, handler) {
  const pathname = new URL(request.url).pathname;
  if (pathname.endsWith("/sign-up/email") || pathname.endsWith("/sign-up/username")) {
    return NextResponse.json(
      { message: "Administrator accounts are provisioned privately." },
      { status: 403 }
    );
  }
  try {
    await ensureAuthMongoConnection();
    return await handler(request);
  } catch (error) {
    console.error("Better Auth MongoDB request failed:", error);
    return NextResponse.json(
      { message: "Authentication service is temporarily unavailable. Check the MongoDB connection and try again." },
      { status: 503 }
    );
  }
}

export const GET = (request) => guardPublicSignUp(request, handlers.GET);
export const POST = (request) => guardPublicSignUp(request, handlers.POST);
