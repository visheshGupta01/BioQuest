import { NextResponse } from "next/server";
import connectToDatabase from "../../../../lib/mongodb";
import CrmCustomer from "../../../../models/CrmCustomer";
import CrmEnquiry from "../../../../models/CrmEnquiry";
import CrmBooking from "../../../../models/CrmBooking";
import CrmActivity from "../../../../models/CrmActivity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (message, status = 400, debugReason) =>
  NextResponse.json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && debugReason
      ? { debugReason }
      : {}),
  }, { status });

function getDevelopmentErrorReason(error) {
  if (process.env.NODE_ENV !== "development") return undefined;
  if (!error) return "Unknown error (no error object was provided).";
  const parts = [
    error.name || "Error",
    error.message || "No error message",
    error.code !== undefined ? `code: ${error.code}` : null,
  ].filter(Boolean);
  return parts.join(" — ").slice(0, 1200);
}

const clean = (value, max = 500) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

function validateContact(body) {
  const name = clean(body.name, 120);
  const phone = clean(body.phone, 24);
  const email = clean(body.email, 254).toLowerCase();
  if (!name || !phone || phone.replace(/\D/g, "").length < 7) return null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return { name, phone, email };
}

export async function POST(request) {
  if (!isSameOrigin(request)) return fail("Invalid request origin.", 403);

  let body;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body.");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) return fail("Invalid request body.");
  if (JSON.stringify(body).length > 6000) return fail("Request is too large.", 413);

  // Quietly accept honeypot submissions without storing them.
  if (clean(body.website, 200)) return NextResponse.json({ success: true });

  const contact = validateContact(body);
  if (!contact) return fail("Please enter your name and a valid phone number. Check your email address too.");

  const type = body.type;
  if (type !== "enquiry" && type !== "booking") return fail("Unsupported request type.");

  let bookingData = null;
  let enquiryData = null;

  if (type === "booking") {
    const service = clean(body.service, 160);
    const appointmentAt = new Date(body.appointmentAt);
    if (!service || !body.appointmentAt || Number.isNaN(appointmentAt.getTime())) {
      return fail("Please choose a test and a valid preferred appointment date and time.");
    }
    if (appointmentAt.getTime() < Date.now() - 60_000) {
      return fail("Please choose a future appointment date and time.");
    }
    bookingData = {
      service,
      appointmentAt,
      instructions: clean(body.instructions, 500),
    };
  } else {
    const subject = clean(body.subject, 160) || "Website contact enquiry";
    const message = clean(body.message, 2000);
    if (!message) return fail("Please add a short message so our team can help.");
    enquiryData = { subject, message };
  }

  try {
    await connectToDatabase();

    const customer = await CrmCustomer.findOneAndUpdate(
      { phone: contact.phone },
      {
        $set: {
          ...contact,
          source: "Website",
          lastContactAt: new Date(),
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
    );

    if (type === "booking") {
      const booking = await CrmBooking.create({
        customer: customer._id,
        service: bookingData.service,
        appointmentAt: bookingData.appointmentAt,
        source: "Website",
        instructions: bookingData.instructions,
      });
      await CrmActivity.create({
        entityType: "booking",
        entityId: booking._id,
        action: "created",
        description: `Website appointment request received for ${contact.name}: ${bookingData.service}.`,
        performedBy: "Website visitor",
      });
      return NextResponse.json({
        success: true,
        message: "Your appointment request has been received. Our team will contact you to confirm it.",
      }, { status: 201 });
    }

    const enquiry = await CrmEnquiry.create({
      customer: customer._id,
      subject: enquiryData.subject,
      message: enquiryData.message,
      source: "Website",
      priority: "normal",
    });
    await CrmActivity.create({
      entityType: "enquiry",
      entityId: enquiry._id,
      action: "created",
      description: `Website enquiry received from ${contact.name}.`,
      performedBy: "Website visitor",
    });
    return NextResponse.json({
      success: true,
      message: "Thank you for contacting BioQuest. Our team will get back to you shortly.",
    }, { status: 201 });
  } catch (error) {
    console.error("Public CRM submission failed:", error);
    return fail(
      "We couldn't submit your request right now. Please try again or contact us by phone.",
      503,
      getDevelopmentErrorReason(error)
    );
  }
}
