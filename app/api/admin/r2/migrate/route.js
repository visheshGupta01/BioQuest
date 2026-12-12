import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getAdminSession } from "../../../../../lib/admin-auth";
import { withPostgres } from "../../../../../lib/postgres";
import { readStructuredSiteContent, updateStructuredImage } from "../../../../../lib/site-content-db";
import { getOptimizedR2ImageUrl, getR2PublicUrl } from "../../../../../lib/r2-images";
import { invalidatePublicSiteContentCache } from "../../../../../lib/public-site-content";

export const dynamic = "force-dynamic";
const MAX_FILE_SIZE = 8 * 1024 * 1024;
const EXTENSIONS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
const isCloudinaryUrl = (value) => typeof value === "string" && /^https?:\/\/res\.cloudinary\.com\//i.test(value);

export async function POST(request) {
  if (!(await getAdminSession(request.headers))) return NextResponse.json({ success: false, message: "Unauthorised." }, { status: 401 });
  try {
    const { env } = await getCloudflareContext({ async: true });
    if (!env.BIOQUEST_MEDIA) return NextResponse.json({ success: false, message: "R2 bucket binding BIOQUEST_MEDIA is missing." }, { status: 503 });
    const body = await request.json().catch(() => ({}));
    const limit = Math.min(10, Math.max(1, Number(body.limit) || 8));
    const snapshot = await withPostgres(({ db }) => readStructuredSiteContent(db));
    const collections = [
      ["healthPackages", snapshot.healthPackages || []],
      ["slideshowImages", snapshot.slideshowImages || []],
      ["aboutGallery", snapshot.aboutGallery || []],
      ["services", snapshot.services || []],
    ];
    let migrated = 0;
    let remaining = 0;
    for (const [collection, items] of collections) {
      for (let index = 0; index < items.length; index += 1) {
        const oldUrl = items[index]?.image;
        if (!isCloudinaryUrl(oldUrl)) continue;
        if (migrated >= limit) { remaining += 1; continue; }
        const source = await fetch(oldUrl, { redirect: "follow", signal: AbortSignal.timeout(15000) });
        if (!source.ok) throw new Error(`Could not download a Cloudinary image (HTTP ${source.status}).`);
        const contentType = (source.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
        if (!EXTENSIONS[contentType]) throw new Error(`Unsupported Cloudinary image type: ${contentType || "unknown"}.`);
        const buffer = await source.arrayBuffer();
        if (!buffer.byteLength || buffer.byteLength > MAX_FILE_SIZE) throw new Error("A Cloudinary image is empty or exceeds the 8 MB migration limit.");
        const key = `bioquest/migrated/${randomUUID()}.${EXTENSIONS[contentType]}`;
        await env.BIOQUEST_MEDIA.put(key, buffer, {
          httpMetadata: { contentType, cacheControl: "public, max-age=31536000, immutable" },
          customMetadata: { migratedFrom: "cloudinary" },
        });
        const imageFields = {
          image: getOptimizedR2ImageUrl(key, undefined, env),
          originalImage: `${getR2PublicUrl(env)}/${key}`, storageKey: key,
        };
        await withPostgres(({ db }) => updateStructuredImage(db, collection, index, items[index].id || "", imageFields));
        migrated += 1;
      }
    }
    const refreshed = await withPostgres(({ db }) => readStructuredSiteContent(db, false));
    remaining = collections.reduce((sum, [key]) => sum + (refreshed[key] || []).filter((item) => isCloudinaryUrl(item.image)).length, 0);
    if (migrated > 0) await invalidatePublicSiteContentCache();
    return NextResponse.json({ success: true, migrated, remaining, message: "Cloudinary originals were retained." }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Cloudinary to R2 migration failed:", error);
    return NextResponse.json({ success: false, message: error.message || "Image migration failed. Check Worker logs." }, { status: 502 });
  }
}
