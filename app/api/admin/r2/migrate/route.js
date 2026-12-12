import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getAdminSession } from "../../../../../lib/admin-auth";
import connectToDatabase from "../../../../../lib/mongodb";
import SiteContent from "../../../../../models/SiteContent";
import { getOptimizedR2ImageUrl, getR2PublicUrl } from "../../../../../lib/r2-images";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COLLECTIONS = ["healthPackages", "slideshowImages", "aboutGallery", "services", "detailedServices"];
const MAX_FILE_SIZE = 8 * 1024 * 1024;
const EXTENSIONS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

function isCloudinaryUrl(value) {
  return typeof value === "string" && /^https?:\/\/res\.cloudinary\.com\//i.test(value);
}

function countRemaining(doc) {
  return COLLECTIONS.reduce((count, collection) => count + (Array.isArray(doc?.[collection]) ? doc[collection].filter((item) => isCloudinaryUrl(item?.image)).length : 0), 0);
}

export async function POST(request) {
  const session = await getAdminSession(request.headers);
  if (!session) return NextResponse.json({ success: false, message: "Unauthorised." }, { status: 401 });

  try {
    const { env } = getCloudflareContext();
    if (!env.BIOQUEST_MEDIA) return NextResponse.json({ success: false, message: "R2 bucket binding BIOQUEST_MEDIA is missing. Check wrangler.jsonc and redeploy." }, { status: 503 });
    await connectToDatabase();
    const doc = await SiteContent.findOne({ key: "global" }).lean();
    if (!doc) return NextResponse.json({ success: true, migrated: 0, remaining: 0 });

    const body = await request.json().catch(() => ({}));
    const limit = Math.min(10, Math.max(1, Number(body.limit) || 8));
    const urlToResult = new Map();
    let migrated = 0;
    const updates = {};

    for (const collection of COLLECTIONS) {
      const items = Array.isArray(doc[collection]) ? [...doc[collection]] : [];
      let changed = false;
      for (let index = 0; index < items.length; index += 1) {
        const oldUrl = items[index]?.image;
        if (!isCloudinaryUrl(oldUrl)) continue;
        let saved = urlToResult.get(oldUrl);
        if (!saved && migrated < limit) {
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
          saved = { key, originalUrl: `${getR2PublicUrl()}/${key}`, url: getOptimizedR2ImageUrl(key) };
          urlToResult.set(oldUrl, saved);
          migrated += 1;
        }
        if (saved) {
          items[index] = { ...items[index], image: saved.url, originalImage: saved.originalUrl, storageKey: saved.key, publicId: saved.key, legacyImage: oldUrl };
          changed = true;
        }
      }
      if (changed) updates[collection] = items;
    }

    if (Object.keys(updates).length) {
      await SiteContent.findOneAndUpdate(
        { key: "global" },
        { $set: updates },
        { new: true, runValidators: true }
      );
    }
    const updated = { ...doc, ...updates };
    return NextResponse.json({ success: true, migrated, remaining: countRemaining(updated), message: "Cloudinary originals were retained." }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Cloudinary to R2 migration failed:", error);
    return NextResponse.json({ success: false, message: error.message || "Image migration failed. Check Worker logs." }, { status: 502 });
  }
}
