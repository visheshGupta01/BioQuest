import { NextResponse } from "next/server";
import { getAdminSession } from "../../../../lib/admin-auth";
import connectToDatabase from "../../../../lib/mongodb";
import CmsContent from "../../../../models/CmsContent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Public website reads only the published document.
export async function GET() {
  try {
    await connectToDatabase();
    const document = await CmsContent.findOne({
      key: "homepage",
      status: "published",
    }).lean();

    return NextResponse.json({
      success: true,
      content: document?.sections ?? null,
      updatedAt: document?.updatedAt ?? null,
    });
  } catch {
    console.error("CMS content read failed.");
    return NextResponse.json(
      { success: false, message: "Unable to load website content." },
      { status: 503 }
    );
  }
}

// Only the authenticated administrator may write CMS content.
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

  if (!payload || typeof payload !== "object" || Array.isArray(payload) ||
      !payload.sections || typeof payload.sections !== "object" ||
      Array.isArray(payload.sections)) {
    return NextResponse.json(
      { success: false, message: "A sections object is required." },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();
    const document = await CmsContent.findOneAndUpdate(
      { key: "homepage" },
      {
        $set: {
          sections: payload.sections,
          status: payload.status === "published" ? "published" : "draft",
          publishedAt: payload.status === "published" ? new Date() : null,
          updatedBy: session.user.email,
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();

    return NextResponse.json({
      success: true,
      content: document.sections,
      status: document.status,
      updatedAt: document.updatedAt,
    });
  } catch {
    console.error("CMS content write failed.");
    return NextResponse.json(
      { success: false, message: "Unable to save website content." },
      { status: 503 }
    );
  }
}
