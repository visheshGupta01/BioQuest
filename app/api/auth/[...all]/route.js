import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "../../../../lib/auth";

const handlers = toNextJsHandler(auth);

async function guardPublicSignUp(request, handler) {
  const pathname = new URL(request.url).pathname;
  if (pathname.endsWith("/sign-up/email") || pathname.endsWith("/sign-up/username")) {
    return NextResponse.json(
      { message: "Administrator accounts are provisioned privately." },
      { status: 403 }
    );
  }
  return handler(request);
}

export const GET = (request) => guardPublicSignUp(request, handlers.GET);
export const POST = (request) => guardPublicSignUp(request, handlers.POST);
