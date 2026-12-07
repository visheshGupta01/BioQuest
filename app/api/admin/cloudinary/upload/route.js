import { NextResponse } from "next/server";
import { createHash, randomUUID } from "node:crypto";
import { getAdminSession } from "../../../../../lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

function fail(message, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function POST(request) {
  const session = await getAdminSession(request.headers);
  if (!session) return fail("Unauthorised.", 401);

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return fail("Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to the server environment.", 503);
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_FILE_SIZE + 256 * 1024) return fail("Image must be 8 MB or smaller.", 413);

  let form;
  try { form = await request.formData(); } catch { return fail("Invalid upload form."); }
  const file = form.get("file");
  if (!file || typeof file.arrayBuffer !== "function") return fail("Choose an image to upload.");
  if (!ALLOWED_TYPES.has(file.type)) return fail("Use a JPG, PNG, WEBP or AVIF image.");
  if (file.size > MAX_FILE_SIZE) return fail("Image must be 8 MB or smaller.", 413);
  if (!file.size) return fail("The selected image is empty.");

  try {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const requestedFolder = form.get("folder");
    const folderConfig = {
      "homepage-slideshow": { folder: "bioquest/homepage-slideshow", prefix: "slide" },
      "about-lab": { folder: "bioquest/about-lab", prefix: "lab" },
      "services": { folder: "bioquest/services", prefix: "service" },
      "health-packages": { folder: "bioquest/health-packages", prefix: "package" },
      "detailed-services": { folder: "bioquest/detailed-services", prefix: "detail" },
    };
    const destination = folderConfig[requestedFolder] || folderConfig["about-lab"];
    const { folder, prefix } = destination;
    const publicId = `${prefix}-${randomUUID()}`;
    const signatureBase = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}`;
    // Cloudinary signs the sorted parameter string followed by the API secret using SHA-1 (not HMAC-SHA1).
    const signature = createHash("sha1").update(`${signatureBase}${apiSecret}`).digest("hex");

    const upload = new FormData();
    upload.append("file", new Blob([await file.arrayBuffer()], { type: file.type }), file.name || "lab-image");
    upload.append("api_key", apiKey);
    upload.append("timestamp", timestamp);
    upload.append("folder", folder);
    upload.append("public_id", publicId);
    upload.append("signature", signature);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
      method: "POST",
      body: upload,
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) {
      console.error("Cloudinary upload failed:", result?.error?.message || response.status);
      return fail(result?.error?.message || "Cloudinary could not upload this image.", 502);
    }

    return NextResponse.json({
      success: true,
      image: {
        secureUrl: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
      },
    }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Cloudinary image upload failed:", error);
    return fail("Image upload failed. Check the server logs and Cloudinary configuration.", 502);
  }
}
