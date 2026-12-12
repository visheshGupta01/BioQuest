import { NextResponse } from "next/server";
import { withPostgres } from "../../../../lib/postgres";
import { siteContent } from "../../../../db/schema";
import { eq } from "drizzle-orm";
import { DEFAULT_WHY_CHOOSE_FEATURES, DEFAULT_DETAILED_SERVICES } from "../../../../lib/site-content-detail-defaults";

export const dynamic = "force-dynamic";

const DEFAULTS = {
  healthTestCatalog: [],
  healthServiceCatalog: [],
  healthPackages: [],
  healthPackageTable: {"title":"Compare Our Health Packages","description":"Compare the included screening tests before choosing a package.","note":"Package contents, current pricing and service arrangements should be reconfirmed with BioQuest before your visit.","rows":[]},
  services: [],
  reviews: [],
  contact: {},
  trustStats: [],
  aboutGallery: [],
  slideshowImages: [],
  whyChooseFeatures: DEFAULT_WHY_CHOOSE_FEATURES,
  detailedServices: DEFAULT_DETAILED_SERVICES
};

export async function GET() {
  try {
    return await withPostgres(async ({ db }) => {
      const [doc] = await db.select().from(siteContent).where(eq(siteContent.key, "global")).limit(1);
      const stored = doc?.content || {};
      const content = Object.fromEntries(
        Object.keys(DEFAULTS).map((key) => [key, stored[key] ?? DEFAULTS[key]])
      );
      return NextResponse.json({ success: true, configured: Boolean(doc), content }, {
        headers: { "Cache-Control": "no-store" }
      });
    });
  } catch (error) {
    console.error("Public site content read failed:", error);
    return NextResponse.json({ success: false, message: "Website content is temporarily unavailable.", content: DEFAULTS }, { status: 503 });
  }
}
