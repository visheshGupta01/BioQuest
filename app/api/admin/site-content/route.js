import { NextResponse } from "next/server";
import { getAdminSession } from "../../../../lib/admin-auth";
import { withPostgres } from "../../../../lib/postgres";
import { readStructuredSiteContent, saveStructuredSiteContent } from "../../../../lib/site-content-db";
import { invalidatePublicSiteContentCache } from "../../../../lib/public-site-content";

export const dynamic = "force-dynamic";

const fail = (message, status = 400) => NextResponse.json({ success: false, message }, { status });
async function authorised(request) { return Boolean(await getAdminSession(request.headers)); }

export async function GET(request) {
  if (!(await authorised(request))) return fail("Unauthorised.", 401);
  try {
    return await withPostgres(async ({ db }) => {
      const content = await readStructuredSiteContent(db, true);
      return NextResponse.json({ success: true, content, storage: "postgres-relational" }, { headers: { "Cache-Control": "no-store" } });
    });
  } catch (error) {
    console.error("Admin structured content read failed:", error);
    return fail("Unable to load website content from PostgreSQL.", 503);
  }
}

export async function PUT(request) {
  if (!(await authorised(request))) return fail("Unauthorised.", 401);
  let body;
  try { body = await request.json(); } catch { return fail("Invalid JSON body."); }
  if (!body || typeof body !== "object" || Array.isArray(body) || JSON.stringify(body).length > 200000) {
    return fail("Invalid or oversized content payload.", 413);
  }
  const content = body.content;
  if (!content || typeof content !== "object" || Array.isArray(content)) return fail("Content object is required.");
  for (const key of ["healthPackages", "services", "reviews", "trustStats", "aboutGallery", "slideshowImages", "whyChooseFeatures"]) {
    if (content[key] !== undefined && !Array.isArray(content[key])) return fail(`Invalid data format for ${key}.`);
  }
  if (content.contact !== undefined && (!content.contact || typeof content.contact !== "object" || Array.isArray(content.contact))) return fail("Invalid contact information.");
  if (content.healthPackageTable?.rows !== undefined && !Array.isArray(content.healthPackageTable.rows)) return fail("Invalid comparison table rows.");
  if ((content.healthPackages || []).some((item) => !String(item?.name || "").trim())) return fail("Every health package needs a name.");
  if (new Set((content.healthPackages || []).map((item) => String(item?.name || "").trim().toLowerCase())).size !== (content.healthPackages || []).length) return fail("Health package names must be unique.");
  if ((content.services || content.detailedServices || []).some((item) => !String(item?.id || "").trim() || !String(item?.name || "").trim())) return fail("Every diagnostic service needs a unique URL ID and a name.");

  try {
    return await withPostgres(async ({ db }) => {
      const saved = await saveStructuredSiteContent(db, content);
      await invalidatePublicSiteContentCache();
      return NextResponse.json({ success: true, content: saved, storage: "postgres-relational" }, { headers: { "Cache-Control": "no-store" } });
    });
  } catch (error) {
    console.error("Admin structured content save failed:", error);
    return fail(error.message || "Unable to save website content.", 503);
  }
}
