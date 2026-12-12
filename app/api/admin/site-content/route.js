import { NextResponse } from "next/server";
import { getAdminSession } from "../../../../lib/admin-auth";
import { withPostgres } from "../../../../lib/postgres";
import { siteContent } from "../../../../db/schema";
import { eq } from "drizzle-orm";
import { DEFAULT_WHY_CHOOSE_FEATURES, DEFAULT_DETAILED_SERVICES } from "../../../../lib/site-content-detail-defaults";

export const dynamic = "force-dynamic";

const SECTIONS = ["healthPackages", "healthTestCatalog", "healthServiceCatalog", "healthPackageTable", "services", "reviews", "contact", "trustStats", "aboutGallery", "slideshowImages", "whyChooseFeatures", "detailedServices"];
const DEFAULTS = {
  healthTestCatalog: [],
  healthServiceCatalog: [],
  healthPackages: [
    { name: "Essential Health Checkup", description: "A basic preventive health screening designed to assess general health.", tests: ["Complete Blood Count (CBC)", "Fasting Blood Sugar", "Lipid Profile", "Urine Routine Examination", "Erythrocyte Sedimentation Rate (ESR)"], image: "https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1100&q=85", visible: true },
    { name: "Comprehensive Full Body Checkup", description: "A broader health assessment covering multiple major organ systems.", tests: ["Complete Blood Count (CBC)", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Thyroid Profile", "Lipid Profile", "Fasting Blood Sugar", "HbA1c", "Urine Routine Examination"], image: "https://images.unsplash.com/photo-1581093458791-9d42e3c3e9d3?auto=format&fit=crop&w=1100&q=85", visible: true },
    { name: "Advanced Wellness Checkup", description: "A preventive package covering nutritional, metabolic and wellness parameters.", tests: ["Complete Blood Count (CBC)", "Liver Function Test", "Kidney Function Test", "Thyroid Profile", "Vitamin D", "Vitamin B12", "HbA1c", "Lipid Profile", "Serum Calcium", "Iron Profile"], image: "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1100&q=85", visible: true },
    { name: "Diabetes Care Package", description: "A specialised screening package for blood sugar assessment and diabetes monitoring.", tests: ["Fasting Blood Sugar", "Postprandial Blood Sugar", "HbA1c", "Lipid Profile", "Kidney Function Test", "Urine Albumin-to-Creatinine Ratio"], image: "https://images.unsplash.com/photo-1615486511484-92e172cc4fe0?auto=format&fit=crop&w=1100&q=85", visible: true },
    { name: "Heart Health Checkup", description: "A screening package focused on cardiovascular risk factors and metabolic health.", tests: ["Total Cholesterol", "HDL Cholesterol", "LDL Cholesterol", "Triglycerides", "Fasting Blood Sugar", "HbA1c", "Kidney Function Test"], image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1100&q=85", visible: true },
    { name: "Senior Citizen Health Checkup", description: "A health screening package designed to support older adults.", tests: ["Complete Blood Count (CBC)", "Liver Function Test", "Kidney Function Test", "Thyroid Profile", "Lipid Profile", "HbA1c", "Vitamin D", "Vitamin B12", "Serum Calcium", "Urine Routine Examination"], image: "https://images.unsplash.com/photo-1576765608866-5b51046452b3?auto=format&fit=crop&w=1100&q=85", visible: true }
  ],
  healthPackageTable: {"title":"Compare Our Health Packages","description":"Compare the included screening tests before choosing a package.","note":"Package contents, current pricing and service arrangements should be reconfirmed with BioQuest before your visit.","rows":[]},
  services: [
    { id: "pathology", name: "Pathology", category: "Diagnostics", description: "Examination of blood, urine and other body samples to help diagnose diseases and monitor health.", image: "/images/services/path.jpeg", features: ["Biological sample examination", "Routine diagnostic analysis", "Health monitoring support"], visible: true },
    { id: "histopathology", name: "Histopathology", category: "Diagnostics", description: "Microscopic examination of tissue samples to help identify abnormal tissue changes and disease.", image: "/images/services/histo.jpeg", features: ["Tissue sample examination", "Microscopic tissue assessment", "Evaluation of abnormal tissue changes"], visible: true },
    { id: "molecular-biology", name: "Molecular Biology", category: "Diagnostics", description: "DNA and RNA-based diagnostic methods used to investigate specific genetic material associated with disease.", image: "/images/services/mole.jpeg", features: ["DNA and RNA analysis", "Molecular diagnostic methods"], visible: true },
    { id: "microbiology", name: "Microbiology", category: "Diagnostics", description: "Study of microorganisms in clinical specimens to help investigate possible infectious causes of illness.", image: "/images/services/micro.jpeg", features: ["Microscopic examination of specimens", "Culture-based laboratory methods"], visible: true }
  ],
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
  trustStats: [],
  aboutGallery: [],
  slideshowImages: [],
  whyChooseFeatures: DEFAULT_WHY_CHOOSE_FEATURES,
  detailedServices: DEFAULT_DETAILED_SERVICES
};

const fail = (message, status = 400) => NextResponse.json({ success: false, message }, { status });
async function authorised(request) {
  return Boolean(await getAdminSession(request.headers));
}
function serialize(doc) {
  const stored = doc?.content || {};
  return Object.fromEntries(SECTIONS.map((key) => [key, stored[key] ?? DEFAULTS[key]]));
}

export async function GET(request) {
  if (!(await authorised(request))) return fail("Unauthorised.", 401);
  try {
    return await withPostgres(async ({ db }) => {
      let [doc] = await db.select().from(siteContent).where(eq(siteContent.key, "global")).limit(1);
      if (!doc) {
        const content = Object.fromEntries(SECTIONS.map((key) => [
          key,
          key === "contact" ? {} :
            key === "healthPackageTable" ? DEFAULTS.healthPackageTable :
            key === "whyChooseFeatures" ? DEFAULT_WHY_CHOOSE_FEATURES :
            key === "detailedServices" ? DEFAULT_DETAILED_SERVICES : [],
        ]));
        [doc] = await db.insert(siteContent).values({ key: "global", content })
          .onConflictDoUpdate({ target: siteContent.key, set: { content, updatedAt: new Date() } })
          .returning();
      } else {
        const content = { ...DEFAULTS, ...(doc.content || {}) };
        if (!Array.isArray(content.whyChooseFeatures)) content.whyChooseFeatures = DEFAULT_WHY_CHOOSE_FEATURES;
        if (!Array.isArray(content.detailedServices)) content.detailedServices = DEFAULT_DETAILED_SERVICES;
        if (JSON.stringify(content) !== JSON.stringify(doc.content || {})) {
          [doc] = await db.update(siteContent).set({ content, updatedAt: new Date() })
            .where(eq(siteContent.key, "global")).returning();
        }
      }
      return NextResponse.json({ success: true, content: serialize(doc) });
    });
  } catch (error) {
    console.error("Admin site content read failed:", error);
    return fail("Unable to load website content. Check the PostgreSQL connection.", 503);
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
    const expectsObject = key === "contact" || key === "healthPackageTable";
    if (expectsObject ? (!value || typeof value !== "object" || Array.isArray(value)) : !Array.isArray(value)) {
      return fail(`Invalid data format for ${key}.`);
    }
    if (key === "healthPackageTable" && value.rows !== undefined && !Array.isArray(value.rows)) {
      return fail("Invalid data format for healthPackageTable.rows.");
    }
  }
  try {
    return await withPostgres(async ({ db }) => {
      const [doc] = await db.insert(siteContent).values({ key: "global", content })
        .onConflictDoUpdate({ target: siteContent.key, set: { content, updatedAt: new Date() } })
        .returning();
      return NextResponse.json({ success: true, content: serialize(doc) });
    });
  } catch (error) {
    console.error("Admin site content save failed:", error);
    return fail("Unable to save website content.", 503);
  }
}
