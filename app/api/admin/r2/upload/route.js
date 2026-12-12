import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getAdminSession } from "../../../../../lib/admin-auth";
import { withPostgres } from "../../../../../lib/postgres";
import { siteContent } from "../../../../../db/schema";
import { getOptimizedR2ImageUrl, getR2PublicUrl } from "../../../../../lib/r2-images";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const EXTENSIONS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

function fail(message, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function POST(request) {
  const session = await getAdminSession(request.headers);
  if (!session) return fail("Unauthorised.", 401);

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_FILE_SIZE + 256 * 1024) return fail("Image must be 8 MB or smaller.", 413);

  let form;
  try { form = await request.formData(); } catch { return fail("Invalid upload form."); }
  const file = form.get("file");
  if (!file || typeof file.arrayBuffer !== "function") return fail("Choose an image to upload.");
  if (!ALLOWED_TYPES.has(file.type)) return fail("Use a JPG, PNG, WEBP or AVIF image.");
  if (!file.size) return fail("The selected image is empty.");
  if (file.size > MAX_FILE_SIZE) return fail("Image must be 8 MB or smaller.", 413);

  const collection = String(form.get("collection") || "");
  const itemIndex = Number(form.get("index"));
  const itemId = String(form.get("itemId") || "");
  const allowedCollections = new Set(["healthPackages", "slideshowImages", "aboutGallery", "services", "detailedServices"]);
  if (!allowedCollections.has(collection) || !Number.isInteger(itemIndex) || itemIndex < 0) {
    return fail("Upload target is invalid. Refresh the admin editor and try again.");
  }

  try {
    const { env } = await getCloudflareContext({ async: true });
    if (!env.BIOQUEST_MEDIA) return fail("R2 bucket binding BIOQUEST_MEDIA is missing. Check wrangler.jsonc and redeploy.", 503);

    const folders = {
      "homepage-slideshow": "slideshow",
      "about-lab": "about",
      "services": "services",
      "health-packages": "packages",
      "detailed-services": "services",
    };
    const folder = folders[String(form.get("folder") || "")] || "misc";
    const key = `bioquest/${folder}/${randomUUID()}.${EXTENSIONS[file.type]}`;
    await env.BIOQUEST_MEDIA.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" },
      customMetadata: { originalName: String(file.name || "image").slice(0, 200) },
    });

    const originalUrl = `${getR2PublicUrl(env)}/${key}`;
    const optimizedUrl = getOptimizedR2ImageUrl(key, undefined, env);

    await withPostgres(async ({ db }) => {
      const [doc] = await db.select().from(siteContent).where(eq(siteContent.key, "global")).limit(1);
      const existing = doc?.content || {};
      const items = Array.isArray(existing[collection]) ? [...existing[collection]] : [];
      const targetIndex = collection === "services" && itemId
        ? items.findIndex((item) => String(item.id || "") === itemId)
        : itemIndex;

      if (targetIndex < 0 || targetIndex >= items.length) {
        if (collection !== "services" || !itemId) throw new Error("The selected item no longer exists. Refresh the admin editor and try again.");
      }

      const imageFields = { image: optimizedUrl, originalImage: originalUrl, storageKey: key, publicId: key };
      const updates = {};

      if (targetIndex >= 0 && targetIndex < items.length) {
        items[targetIndex] = { ...items[targetIndex], ...imageFields };
        updates[collection] = items;
      }
      if (collection === "services" && itemId) {
        const details = Array.isArray(existing.detailedServices) ? [...existing.detailedServices] : [];
        const index = details.findIndex((item) => String(item.id || "") === itemId);
        if (index >= 0) { details[index] = { ...details[index], ...imageFields }; updates.detailedServices = details; }
      }
      if (collection === "detailedServices" && itemId) {
        const services = Array.isArray(existing.services) ? [...existing.services] : [];
        const index = services.findIndex((item) => String(item.id || "") === itemId);
        if (index >= 0) { services[index] = { ...services[index], ...imageFields }; updates.services = services; }
      }
      const content = { ...existing, ...updates };
      await db.insert(siteContent).values({ key: "global", content })
        .onConflictDoUpdate({ target: siteContent.key, set: { content, updatedAt: new Date() } });
    });

    return NextResponse.json({
      success: true,
      saved: true,
      image: { url: optimizedUrl, originalUrl, storageKey: key, width: null, height: null, format: EXTENSIONS[file.type] },
    }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("R2 image upload failed:", error);
    return fail("Image upload failed. Verify the R2 bucket binding, public domain and database connection.", 502);
  }
}
