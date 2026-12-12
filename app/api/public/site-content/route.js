import { NextResponse } from "next/server";
import { getPublicSiteContent } from "../../../../lib/public-site-content";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await getPublicSiteContent();
    return NextResponse.json(result, {
      headers: { "Cache-Control": "public, max-age=60, s-maxage=60" },
    });
  } catch (error) {
    console.error("Public structured content read failed:", error);
    return NextResponse.json({ success: false, message: "Website content is temporarily unavailable.", content: {} }, { status: 503 });
  }
}
