import { NextResponse } from "next/server";
import { getAdminSession } from "../../../../lib/admin-auth";
import connectToDatabase from "../../../../lib/mongodb";
import SiteContent from "../../../../models/SiteContent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SECTIONS = ["healthPackages", "services", "reviews", "contact", "trustStats"];
const DEFAULTS = {
  healthPackages: [],
  services: [],
  reviews: [],
  contact: {
    phone: "+917250261090",
    whatsapp: "+917250261090",
    email: "bioquestdiagnosticscenter@gmail.com",
    address: "Dev Damodar Building, First Floor, Bariatu Road, Behind C N Honda Showroom, Bariatu, Ranchi, Jharkhand 834009",
    mapUrl: "",
    openingHours: [
      { day: "Monday", open: "", close: "", closed: false },
      { day: "Tuesday", open: "", close: "", closed: false },
      { day: "Wednesday", open: "", close: "", closed: false },
      { day: "Thursday", open: "", close: "", closed: false },
      { day: "Friday", open: "", close: "", closed: false },
      { day: "Saturday", open: "", close: "", closed: false },
      { day: "Sunday", open: "", close: "", closed: false }
    ],
    hoursNote: "Please contact us to confirm current opening hours and home collection availability."
  },
  trustStats: []
};

const fail = (message, status = 400) => NextResponse.json({ success: false, message }, { status });
async function authorised(request) {
  return Boolean(await getAdminSession(request.headers));
}
function serialize(doc) {
  if (!doc) return { ...DEFAULTS };
  const result = {};
  for (const key of SECTIONS) result[key] = doc[key] ?? DEFAULTS[key];
  return result;
}

export async function GET(request) {
  if (!(await authorised(request))) return fail("Unauthorised.", 401);
  try {
    await connectToDatabase();
    const doc = await SiteContent.findOne({ key: "global" }).lean();
    return NextResponse.json({ success: true, content: serialize(doc) });
  } catch (error) {
    console.error("Admin site content read failed:", error);
    return fail("Unable to load website content. Check the database connection.", 503);
  }
}

export async function PUT(request) {
  if (!(await authorised(request))) return fail("Unauthorised.", 401);
  let body;
  try { body = await request.json(); } catch { return fail("Invalid JSON body."); }
  if (!body || typeof body !== "object" || Array.isArray(body) || JSON.stringify(body).length > 100000) {
    return fail("Invalid or oversized content payload.", 413);
  }
  const content = body.content;
  if (!content || typeof content !== "object" || Array.isArray(content)) return fail("Content object is required.");
  for (const key of SECTIONS) {
    if (!(key in content)) return fail(`Missing content section: ${key}.`);
    const value = content[key];
    if (key === "contact" ? (!value || typeof value !== "object" || Array.isArray(value)) : !Array.isArray(value)) {
      return fail(`Invalid data format for ${key}.`);
    }
  }
  try {
    await connectToDatabase();
    const update = Object.fromEntries(SECTIONS.map((key) => [key, content[key]]));
    const doc = await SiteContent.findOneAndUpdate(
      { key: "global" },
      { $set: update, $setOnInsert: { key: "global" } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();
    return NextResponse.json({ success: true, content: serialize(doc) });
  } catch (error) {
    console.error("Admin site content save failed:", error);
    return fail("Unable to save website content.", 503);
  }
}
