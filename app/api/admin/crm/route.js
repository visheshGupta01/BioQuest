import { NextResponse } from "next/server";
import { and, count, desc, eq } from "drizzle-orm";
import { getAdminSession } from "../../../../lib/admin-auth";
import { withPostgres } from "../../../../lib/postgres";
import { crmCustomers, crmEnquiries, crmBookings, crmActivities } from "../../../../db/schema";

export const dynamic = "force-dynamic";

const jsonError = (message, status = 400) => NextResponse.json({ success: false, message }, { status });
const clean = (value, max = 500) => typeof value === "string" ? value.trim().slice(0, max) : "";

function validContact(body) {
  const name = clean(body?.name, 120);
  const phone = clean(body?.phone, 24);
  const email = clean(body?.email, 254).toLowerCase();
  if (!name || !phone || phone.replace(/\D/g, "").length < 7) return null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return { name, phone, email };
}

async function logActivity(db, entityType, entityId, action, description, email) {
  await db.insert(crmActivities).values({ entityType, entityId, action, description, performedBy: email || "" });
}

export async function GET(request) {
  const session = await getAdminSession(request.headers);
  if (!session) return jsonError("Unauthorised.", 401);
  try {
    return await withPostgres(async ({ db }) => {
      const [customerRows, enquiryRows, bookingRows, activities, enquiryCounts, bookingCounts] = await Promise.all([
        db.select().from(crmCustomers).orderBy(desc(crmCustomers.updatedAt)).limit(200),
        db.select({ enquiry: crmEnquiries, customer: crmCustomers })
          .from(crmEnquiries).leftJoin(crmCustomers, eq(crmEnquiries.customerId, crmCustomers.id))
          .orderBy(desc(crmEnquiries.createdAt)).limit(200),
        db.select({ booking: crmBookings, customer: crmCustomers })
          .from(crmBookings).leftJoin(crmCustomers, eq(crmBookings.customerId, crmCustomers.id))
          .orderBy(desc(crmBookings.appointmentAt)).limit(200),
        db.select().from(crmActivities).orderBy(desc(crmActivities.createdAt)).limit(30),
        db.select({ status: crmEnquiries.status, total: count() }).from(crmEnquiries).groupBy(crmEnquiries.status),
        db.select({ status: crmBookings.status, total: count() }).from(crmBookings).groupBy(crmBookings.status),
      ]);
      const enquiries = enquiryRows.map(({ enquiry, customer }) => ({ ...enquiry, customer }));
      const bookings = bookingRows.map(({ booking, customer }) => ({ ...booking, customer }));
      return NextResponse.json({
        success: true, customers: customerRows, enquiries, bookings, activities,
        metrics: {
          customers: customerRows.length,
          enquiries: enquiries.length,
          newEnquiries: Number(enquiryCounts.find((x) => x.status === "new")?.total || 0),
          followUps: Number(enquiryCounts.find((x) => x.status === "follow_up")?.total || 0),
          upcomingBookings: bookingCounts.filter((x) => ["requested", "confirmed"].includes(x.status))
            .reduce((n, x) => n + Number(x.total), 0),
        },
      });
    });
  } catch (error) {
    console.error("CRM read failed:", error);
    return jsonError("Unable to load CRM data. Check the PostgreSQL connection.", 503);
  }
}

export async function POST(request) {
  const session = await getAdminSession(request.headers);
  if (!session) return jsonError("Unauthorised.", 401);
  let body;
  try { body = await request.json(); } catch { return jsonError("Invalid JSON body."); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return jsonError("Invalid request body.");
  if (JSON.stringify(body).length > 12000) return jsonError("Request is too large.", 413);
  if (!["customer", "enquiry", "booking"].includes(body.type)) return jsonError("Unsupported CRM record type.");

  try {
    return await withPostgres(async ({ db }) => {
      const contact = validContact(body);
      if (!contact) return jsonError("Enter a name, valid phone number and valid email address (if supplied).");
      const now = new Date();
      const [customer] = await db.insert(crmCustomers).values({
        ...contact, source: clean(body.source, 80) || "Website", lastContactAt: now, updatedAt: now,
      }).onConflictDoUpdate({
        target: crmCustomers.phone,
        set: { ...contact, source: clean(body.source, 80) || "Website", lastContactAt: now, updatedAt: now },
      }).returning();
      const email = session.user.email;

      if (body.type === "enquiry") {
        const [enquiry] = await db.insert(crmEnquiries).values({
          customerId: customer.id, subject: clean(body.subject, 160) || "General enquiry",
          message: clean(body.message, 2000), source: clean(body.source, 80) || "Website",
          priority: ["low", "normal", "high"].includes(body.priority) ? body.priority : "normal",
          assignedTo: clean(body.assignedTo, 120),
        }).returning();
        await logActivity(db, "enquiry", enquiry.id, "created", `Enquiry created for ${contact.name}.`, email);
        return NextResponse.json({ success: true, record: enquiry }, { status: 201 });
      }

      if (body.type === "booking") {
        const service = clean(body.service, 160);
        const appointmentAt = new Date(body.appointmentAt);
        if (!service || !body.appointmentAt || Number.isNaN(appointmentAt.getTime())) {
          return jsonError("A service and valid appointment date/time are required.");
        }
        const [booking] = await db.insert(crmBookings).values({
          customerId: customer.id, service, appointmentAt,
          source: clean(body.source, 80) || "Admin", instructions: clean(body.instructions, 500),
        }).returning();
        await logActivity(db, "booking", booking.id, "created", `Booking requested for ${contact.name}: ${service}.`, email);
        return NextResponse.json({ success: true, record: booking }, { status: 201 });
      }

      await logActivity(db, "customer", customer.id, "created_or_updated", `Customer record saved for ${contact.name}.`, email);
      return NextResponse.json({ success: true, record: customer }, { status: 201 });
    });
  } catch (error) {
    console.error("CRM create failed:", error);
    return jsonError("Unable to create CRM record.", 503);
  }
}

export async function PATCH(request) {
  const session = await getAdminSession(request.headers);
  if (!session) return jsonError("Unauthorised.", 401);
  let body;
  try { body = await request.json(); } catch { return jsonError("Invalid JSON body."); }
  if (!body || typeof body.id !== "string" || !/^[0-9a-f-]{36}$/i.test(body.id)) {
    return jsonError("A valid record ID is required.");
  }

  try {
    return await withPostgres(async ({ db }) => {
      const isEnquiry = body.type === "enquiry";
      const isBooking = body.type === "booking";
      if (!isEnquiry && !isBooking) return jsonError("Unsupported record type.");
      const table = isEnquiry ? crmEnquiries : crmBookings;
      const [record] = await db.select().from(table).where(eq(table.id, body.id)).limit(1);
      if (!record) return jsonError("Record not found.", 404);

      const allowed = isEnquiry
        ? ["new", "contacted", "follow_up", "converted", "closed"]
        : ["requested", "confirmed", "completed", "cancelled", "no_show"];
      if (typeof body.status === "string" && !allowed.includes(body.status)) return jsonError("Invalid status.");
      if (typeof body.note === "string" && !clean(body.note, 1000)) return jsonError("Note cannot be empty.");
      if (isBooking && body.appointmentAt && Number.isNaN(new Date(body.appointmentAt).getTime())) {
        return jsonError("Invalid appointment date.");
      }

      const updates = { updatedAt: new Date() };
      const activities = [];
      if (typeof body.status === "string" && body.status !== record.status) {
        updates.status = body.status;
        activities.push(["status_changed", `Status changed to ${body.status}.`]);
      }
      if (typeof body.note === "string") {
        updates.notes = [...(Array.isArray(record.notes) ? record.notes : []), {
          body: clean(body.note, 1000), createdBy: session.user.email, createdAt: new Date(),
        }];
        activities.push(["note_added", "An internal note was added."]);
      }
      if (isBooking && body.appointmentAt) {
        updates.appointmentAt = new Date(body.appointmentAt);
        activities.push(["rescheduled", "Appointment date/time updated."]);
      }

      const [updated] = await db.update(table).set(updates).where(eq(table.id, body.id)).returning();
      for (const [action, description] of activities) {
        await logActivity(db, body.type, body.id, action, description, session.user.email);
      }
      return NextResponse.json({ success: true, record: updated });
    });
  } catch (error) {
    console.error("CRM update failed:", error);
    return jsonError("Unable to update CRM record.", 503);
  }
}
