import { NextResponse } from "next/server";
import connectToDatabase from "../../../../lib/mongodb";
import SiteContent from "../../../../models/SiteContent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULTS = {
  healthPackages: [],
  services: [],
  reviews: [],
  contact: {},
  trustStats: []
};

export async function GET() {
  try {
    await connectToDatabase();
    const doc = await SiteContent.findOne({ key: "global" }).lean();
    const content = doc ? Object.fromEntries(Object.keys(DEFAULTS).map((key) => [key, doc[key] ?? DEFAULTS[key]])) : DEFAULTS;
    return NextResponse.json({ success: true, configured: Boolean(doc), content }, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" }
    });
  } catch (error) {
    console.error("Public site content read failed:", error);
    return NextResponse.json({ success: false, message: "Website content is temporarily unavailable.", content: DEFAULTS }, { status: 503 });
  }
}
