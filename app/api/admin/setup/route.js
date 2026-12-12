import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { count } from "drizzle-orm";
import { withPostgres } from "../../../../lib/postgres";
import { createAuth } from "../../../../lib/auth";
import { user } from "../../../../db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeEqual(left, right) {
  const a = Buffer.from(left || "");
  const b = Buffer.from(right || "");
  return a.length === b.length && timingSafeEqual(a, b);
}

// One-time bootstrap: remove ADMIN_SETUP_SECRET from deployment env after success.
export async function POST(request) {
  const setupSecret = process.env.ADMIN_SETUP_SECRET;
  const suppliedSecret = request.headers.get("x-admin-setup-secret");

  if (!setupSecret || !safeEqual(setupSecret, suppliedSecret)) {
    return NextResponse.json({ message: "Unauthorised." }, { status: 401 });
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) {
    return NextResponse.json({ message: "ADMIN_EMAIL is not configured." }, { status: 500 });
  }

  try {
    return await withPostgres(async ({ db }) => {
      const [existing] = await db.select({ total: count() }).from(user);
      if (Number(existing?.total || 0) > 0) {
        return NextResponse.json(
          { message: "An account already exists. Bootstrap is permanently closed." },
          { status: 409 }
        );
      }

      const body = await request.json();
      const name = typeof body.name === "string" ? body.name.trim() : "";
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      const password = typeof body.password === "string" ? body.password : "";

      if (!name || email !== adminEmail || password.length < 12 || password.length > 128) {
        return NextResponse.json(
          { message: "Provide the configured admin email, a name and a 12–128 character password." },
          { status: 400 }
        );
      }

      const auth = createAuth(db);
      await auth.api.signUpEmail({ body: { name, email, password } });
      return NextResponse.json({
        success: true,
        message: "Administrator created. Remove ADMIN_SETUP_SECRET from your environment now, then sign in.",
      });
    });
  } catch (error) {
    console.error("Admin bootstrap failed:", error);
    return NextResponse.json({ message: "Unable to create the administrator." }, { status: 500 });
  }
}
