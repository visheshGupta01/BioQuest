import { NextResponse } from "next/server";
import { withPostgres } from "../../../../lib/postgres";
import { readStructuredSiteContent } from "../../../../lib/site-content-db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return await withPostgres(async ({ db }) => {
      const content = await readStructuredSiteContent(db);
      const configured = Object.values(content).some((value) => Array.isArray(value) ? value.length > 0 : value && typeof value === "object" ? Object.keys(value).length > 0 : false);
      return NextResponse.json({ success: true, configured, content, storage: "postgres-relational" }, {
        headers: { "Cache-Control": "no-store" }
      });
    });
  } catch (error) {
    console.error("Public structured content read failed:", error);
    return NextResponse.json({ success: false, message: "Website content is temporarily unavailable.", content: {} }, { status: 503 });
  }
}
