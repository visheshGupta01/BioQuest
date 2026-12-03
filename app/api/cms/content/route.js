import { NextResponse } from "next/server";
import { getAdminSession } from "../../../../lib/admin-auth";
import connectToDatabase from "../../../../lib/mongodb";
import CmsContent from "../../../../models/CmsContent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Public endpoint: never return draft content.
export async function GET() {
  try {
    await connectToDatabase();
    const document = await CmsContent.findOne({ key: "homepage" }).lean();
    const published =
      document?.publishedSections ??
      (document?.status === "published" ? document?.sections : null);

    return NextResponse.json({
      success: true,
      content: published ?? null,
      updatedAt: document?.publishedAt ?? null,
    });
  } catch {
    console.error("CMS public content read failed.");
    return NextResponse.json(
      { success: false, message: "Unable to load website content." },
      { status: 503 }
    );
  }
}

// Authenticated administrator only. Saving a draft never changes publishedSections.
export async function PUT(request) {
  const session = await getAdminSession(request.headers);
  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorised." },
      { status: 401 }
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON body." },
      { status: 400 }
    );
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json(
      { success: false, message: "A valid request body is required." },
      { status: 400 }
    );
  }

  const action = payload.action;
  if (!["saveDraft", "publish"].includes(action)) {
    return NextResponse.json(
      { success: false, message: "Action must be saveDraft or publish." },
      { status: 400 }
    );
  }

  if (
    action === "saveDraft" &&
    (!payload.sections ||
      typeof payload.sections !== "object" ||
      Array.isArray(payload.sections))
  ) {
    return NextResponse.json(
      { success: false, message: "A sections object is required." },
      { status: 400 }
    );
  }

  // Avoid unexpectedly large content payloads.
  if (JSON.stringify(payload).length > 100_000) {
    return NextResponse.json(
      { success: false, message: "Content payload is too large." },
      { status: 413 }
    );
  }

  try {
    await connectToDatabase();
    let document = await CmsContent.findOne({ key: "homepage" });

    if (!document) {
      document = new CmsContent({ key: "homepage", draftSections: {} });
    }

    if (action === "saveDraft") {
      // Preserve the old live version when migrating a legacy single-field document.
      if (!document.publishedSections && document.status === "published" && document.sections) {
        document.publishedSections = document.sections;
      }
      document.draftSections = payload.sections;
      document.updatedBy = session.user.email;
      document.status = "draft";
      await document.save();
      return NextResponse.json({
        success: true,
        action,
        draftSections: document.draftSections,
        publishedSections: document.publishedSections ?? null,
        updatedAt: document.updatedAt,
        publishedAt: document.publishedAt,
      });
    }

    // Backfill an older published document before replacing its live content.
    if (!document.publishedSections && document.status === "published" && document.sections) {
      document.publishedSections = document.sections;
    }
    if (!document.draftSections || Object.keys(document.draftSections).length === 0) {
      return NextResponse.json(
        { success: false, message: "Save a draft before publishing." },
        { status: 409 }
      );
    }

    document.publishedSections = document.draftSections;
    document.publishedAt = new Date();
    document.publishedBy = session.user.email;
    document.status = "published";
    await document.save();

    return NextResponse.json({
      success: true,
      action,
      draftSections: document.draftSections,
      publishedSections: document.publishedSections,
      updatedAt: document.updatedAt,
      publishedAt: document.publishedAt,
    });
  } catch {
    console.error("CMS content write failed.");
    return NextResponse.json(
      { success: false, message: "Unable to update website content." },
      { status: 503 }
    );
  }
}
