import { NextResponse } from "next/server";
import { getAdminSession } from "../../../../../lib/admin-auth";
import connectToDatabase from "../../../../../lib/mongodb";
import CmsContent from "../../../../../models/CmsContent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const session = await getAdminSession(request.headers);
  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorised." },
      { status: 401 }
    );
  }

  try {
    await connectToDatabase();
    const document = await CmsContent.findOne({ key: "homepage" }).lean();
    const legacyPublished =
      document?.status === "published" ? document?.sections : null;

    return NextResponse.json({
      success: true,
      draftSections: document?.draftSections ?? document?.sections ?? null,
      publishedSections: document?.publishedSections ?? legacyPublished,
      updatedAt: document?.updatedAt ?? null,
      publishedAt: document?.publishedAt ?? null,
    });
  } catch {
    console.error("CMS admin content read failed.");
    return NextResponse.json(
      { success: false, message: "Unable to load editor content." },
      { status: 503 }
    );
  }
}
