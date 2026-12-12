import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getAdminSession } from "../../../../../lib/admin-auth";
import { withPostgres } from "../../../../../lib/postgres";
import { updateStructuredImage } from "../../../../../lib/site-content-db";
import { getOptimizedR2ImageUrl, getR2PublicUrl } from "../../../../../lib/r2-images";
import { invalidatePublicSiteContentCache } from "../../../../../lib/public-site-content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const EXTENSIONS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
const fail = (message, status = 400) => NextResponse.json({ success: false, message }, { status });

function matchesImageSignature(bytes, mimeType) {
  if (mimeType === "image/jpeg") return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mimeType === "image/png") return bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  if (mimeType === "image/webp") return bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (mimeType === "image/avif") return bytes.length >= 12 && String.fromCharCode(...bytes.slice(4, 8)) === "ftyp" && ["avif", "avis"].includes(String.fromCharCode(...bytes.slice(8, 12)));
  return false;
}

export async function POST(request) {
  if (!(await getAdminSession(request.headers))) return fail("Unauthorised.", 401);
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
  const index = Number(form.get("index"));
  const itemId = String(form.get("itemId") || "");
  const allowed = new Set(["healthPackages", "slideshowImages", "aboutGallery", "services", "detailedServices"]);
  if (!allowed.has(collection) || !Number.isInteger(index) || index < 0) {
    return fail("Upload target is invalid. Refresh the admin editor and try again.");
  }

  try {
    const { env } = await getCloudflareContext({ async: true });
    if (!env.BIOQUEST_MEDIA) return fail("R2 bucket binding BIOQUEST_MEDIA is missing.", 503);
    const folders = { "homepage-slideshow": "slideshow", "about-lab": "about", services: "services", "health-packages": "packages", "detailed-services": "services" };
    const folder = folders[String(form.get("folder") || "")] || "misc";
    const key = `bioquest/${folder}/${randomUUID()}.${EXTENSIONS[file.type]}`;
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!matchesImageSignature(bytes, file.type)) {
      return fail("The uploaded file content does not match its image type. Please choose a valid image.", 415);
    }
    await env.BIOQUEST_MEDIA.put(key, bytes, {
      httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" },
      customMetadata: { originalName: String(file.name || "image").slice(0, 200) },
    });
    const originalUrl = `${getR2PublicUrl(env)}/${key}`;
    const optimizedUrl = getOptimizedR2ImageUrl(key, undefined, env);
    const imageFields = { image: optimizedUrl, originalImage: originalUrl, storageKey: key };
    if (itemId) {
      await withPostgres(({ db }) => updateStructuredImage(db, collection, index, itemId, imageFields));
      await invalidatePublicSiteContentCache();
    }
    return NextResponse.json({
      success: true, saved: true,
      image: { url: optimizedUrl, originalUrl, storageKey: key, width: null, height: null, format: EXTENSIONS[file.type] },
    }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("R2 image upload failed:", error);
    return fail(error.message || "Image upload failed. Verify R2 and PostgreSQL configuration.", 502);
  }
}
