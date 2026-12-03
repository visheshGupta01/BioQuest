import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getAdminSession } from "../../../../lib/admin-auth";
import connectToDatabase from "../../../../lib/mongodb";
import CrmCustomer from "../../../../models/CrmCustomer";
import CrmEnquiry from "../../../../models/CrmEnquiry";
import CrmBooking from "../../../../models/CrmBooking";
import CrmActivity from "../../../../models/CrmActivity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const jsonError = (message, status = 400) =>
  NextResponse.json({ success: false, message }, { status });

function clean(value, max = 500) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function validContact(body) {
  const name = clean(body?.name, 120);
  const phone = clean(body?.phone, 24);
  const email = clean(body?.email, 254).toLowerCase();
  if (!name || !phone || phone.replace(/\D/g, "").length < 7) return null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return { name, phone, email };
}
async function logActivity(entityType, entityId, action, description, email) {
  await CrmActivity.create({ entityType, entityId, action, description, performedBy: email || "" });
}

export async function GET(request) {
  const session = await getAdminSession(request.headers);
  if (!session) return jsonError("Unauthorised.", 401);

  try {
    await connectToDatabase();
    const [customers, enquiries, bookings, activities, enquiryCounts, bookingCounts] = await Promise.all([
      CrmCustomer.find().sort({ updatedAt: -1 }).limit(200).lean(),
      CrmEnquiry.find().populate("customer", "name phone email").sort({ createdAt: -1 }).limit(200).lean(),
      CrmBooking.find().populate("customer", "name phone email").sort({ appointmentAt: 1 }).limit(200).lean(),
      CrmActivity.find().sort({ createdAt: -1 }).limit(30).lean(),
      CrmEnquiry.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      CrmBooking.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);
    return NextResponse.json({
      success: true, customers, enquiries, bookings, activities,
      metrics: {
        customers: customers.length,
        enquiries: enquiries.length,
        newEnquiries: enquiryCounts.find((x) => x._id === "new")?.count || 0,
        followUps: enquiryCounts.find((x) => x._id === "follow_up")?.count || 0,
        upcomingBookings: bookingCounts.filter((x) => ["requested", "confirmed"].includes(x._id)).reduce((n, x) => n + x.count, 0),
      },
    });
  } catch (error) {
    console.error("CRM read failed:", error);
    return jsonError("Unable to load CRM data. Check the database connection.", 503);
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
    await connectToDatabase();
    const contact = validContact(body);
    if (!contact) return jsonError("Enter a name, valid phone number and valid email address (if supplied).");
    const customer = await CrmCustomer.findOneAndUpdate(
      { phone: contact.phone },
      { $set: { ...contact, source: clean(body.source, 80) || "Website", lastContactAt: new Date() } },
      { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
    );
    const email = session.user.email;

    if (body.type === "enquiry") {
      const enquiry = await CrmEnquiry.create({
        customer: customer._id,
        subject: clean(body.subject, 160) || "General enquiry",
        message: clean(body.message, 2000),
        source: clean(body.source, 80) || "Website",
        priority: ["low", "normal", "high"].includes(body.priority) ? body.priority : "normal",
        assignedTo: clean(body.assignedTo, 120),
      });
      await logActivity("enquiry", enquiry._id, "created", `Enquiry created for ${contact.name}.`, email);
      return NextResponse.json({ success: true, record: enquiry }, { status: 201 });
    }

    if (body.type === "booking") {
      const service = clean(body.service, 160);
      const appointmentAt = new Date(body.appointmentAt);
      if (!service || !body.appointmentAt || Number.isNaN(appointmentAt.getTime())) return jsonError("A service and valid appointment date/time are required.");
      const booking = await CrmBooking.create({
        customer: customer._id, service, appointmentAt,
        source: clean(body.source, 80) || "Admin",
        instructions: clean(body.instructions, 500),
      });
      await logActivity("booking", booking._id, "created", `Booking requested for ${contact.name}: ${service}.`, email);
      return NextResponse.json({ success: true, record: booking }, { status: 201 });
    }

    await logActivity("customer", customer._id, "created_or_updated", `Customer record saved for ${contact.name}.`, email);
    return NextResponse.json({ success: true, record: customer }, { status: 201 });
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
  if (!body || !mongoose.Types.ObjectId.isValid(body.id)) return jsonError("A valid record ID is required.");

  try {
    await connectToDatabase();
    const email = session.user.email;
    const isEnquiry = body.type === "enquiry";
    const isBooking = body.type === "booking";
    if (!isEnquiry && !isBooking) return jsonError("Unsupported record type.");

    const Model = isEnquiry ? CrmEnquiry : CrmBooking;
    const record = await Model.findById(body.id);
    if (!record) return jsonError("Record not found.", 404);

    const allowed = isEnquiry
      ? ["new", "contacted", "follow_up", "converted", "closed"]
      : ["requested", "confirmed", "completed", "cancelled", "no_show"];
    if (typeof body.status === "string" && !allowed.includes(body.status)) return jsonError("Invalid status.");
    if (typeof body.note === "string" && !clean(body.note, 1000)) return jsonError("Note cannot be empty.");
    if (isBooking && body.appointmentAt && Number.isNaN(new Date(body.appointmentAt).getTime())) return jsonError("Invalid appointment date.");

    const activityEntries = [];
    if (typeof body.status === "string" && body.status !== record.status) {
      record.status = body.status;
      activityEntries.push(["status_changed", `Status changed to ${body.status}.`]);
    }

    if (typeof body.note === "string") {
      record.notes.push({ body: clean(body.note, 1000), createdBy: email });
      activityEntries.push(["note_added", "An internal note was added."]);
    }

    if (isBooking && body.appointmentAt) {
      record.appointmentAt = new Date(body.appointmentAt);
      activityEntries.push(["rescheduled", "Appointment date/time updated."]);
    }

    await record.save();
    for (const [action, description] of activityEntries) {
      await logActivity(body.type, record._id, action, description, email);
    }
    return NextResponse.json({ success: true, record });
  } catch (error) {
    console.error("CRM update failed:", error);
    return jsonError("Unable to update CRM record.", 503);
  }
}
