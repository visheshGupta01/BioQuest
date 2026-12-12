import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { withPostgres } from "../../../../lib/postgres";
import { crmCustomers, crmEnquiries, crmBookings, crmActivities } from "../../../../db/schema";

export const dynamic = "force-dynamic";

const fail = (message, status = 400) =>
  NextResponse.json({ success: false, message }, { status });

const clean = (value, max = 500) => typeof value === "string" ? value.trim().slice(0, max) : "";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).host === request.headers.get("host"); }
  catch { return false; }
}

function validateContact(body) {
  const name = clean(body.name, 120);
  const phone = clean(body.phone, 24);
  const email = clean(body.email, 254).toLowerCase();
  if (!name || !phone || phone.replace(/\D/g, "").length < 7) return null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return { name, phone, email };
}

async function sendBookingNotification(env, { contact, bookingData, recordId, type }) {
  const apiKey = env.RESEND_API_KEY || process.env.RESEND_API_KEY;
  const sender = env.RESEND_FROM || process.env.RESEND_FROM;
  const recipient = env.ADMIN_EMAIL || process.env.ADMIN_EMAIL;

  if (!apiKey || !sender || !recipient) {
    console.error("BioQuest email configuration missing:", {
      apiKey: Boolean(apiKey), sender: Boolean(sender), recipient: Boolean(recipient),
      recordId: String(recordId),
    });
    return false;
  }

  const date = bookingData
    ? new Date(bookingData.appointmentAt).toLocaleString("en-IN", {
        dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
      })
    : "";

  const details = bookingData
    ? `
      <p><strong>Requested test/package:</strong> ${escapeHtml(bookingData.service)}</p>
      <p><strong>Preferred appointment:</strong> ${escapeHtml(date)}</p>
      <p><strong>Collection / instructions:</strong> ${escapeHtml(bookingData.instructions || "Not provided")}</p>
    `
    : `
      <p><strong>Subject:</strong> ${escapeHtml(bookingData.subject)}</p>
      <p><strong>Message:</strong> ${escapeHtml(bookingData.message)}</p>
    `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: contact.email || undefined,
        subject: type === "booking"
          ? `New BioQuest appointment request — ${contact.name}`
          : `New BioQuest website enquiry — ${contact.name}`,
        html: `
          <h2>New BioQuest ${type === "booking" ? "appointment request" : "website enquiry"}</h2>
          <p><strong>CRM record ID:</strong> ${escapeHtml(String(recordId))}</p>
          <p><strong>Name:</strong> ${escapeHtml(contact.name)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(contact.phone)}</p>
          <p><strong>Email:</strong> ${escapeHtml(contact.email || "Not provided")}</p>
          ${details}
        `,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      const providerError = await response.text().catch(() => "");
      console.error("BioQuest Resend notification failed:", response.status, providerError.slice(0, 500));
      return false;
    }
    return true;
  } catch (error) {
    console.error("BioQuest Resend request error:", error);
    return false;
  }
}

export async function POST(request) {
  if (!isSameOrigin(request)) return fail("Invalid request origin.", 403);
  let body;
  try { body = await request.json(); } catch { return fail("Invalid request body."); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return fail("Invalid request body.");
  if (JSON.stringify(body).length > 6000) return fail("Request is too large.", 413);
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
    if (appointmentAt.getTime() < Date.now() - 60_000) return fail("Please choose a future appointment date and time.");
    bookingData = { service, appointmentAt, instructions: clean(body.instructions, 500) };
  } else {
    const subject = clean(body.subject, 160) || "Website contact enquiry";
    const message = clean(body.message, 2000);
    if (!message) return fail("Please add a short message so our team can help.");
    enquiryData = { subject, message };
  }

  try {
    const saved = await withPostgres(async ({ db }) => {
      const now = new Date();
      const [customer] = await db.insert(crmCustomers).values({
        ...contact, source: "Website", lastContactAt: now, updatedAt: now,
      }).onConflictDoUpdate({
        target: crmCustomers.phone,
        set: { ...contact, source: "Website", lastContactAt: now, updatedAt: now },
      }).returning();

      if (type === "booking") {
        const [booking] = await db.insert(crmBookings).values({
          customerId: customer.id, service: bookingData.service,
          appointmentAt: bookingData.appointmentAt, source: "Website",
          instructions: bookingData.instructions,
        }).returning();
        await db.insert(crmActivities).values({
          entityType: "booking", entityId: booking.id, action: "created",
          description: `Website appointment request received for ${contact.name}: ${bookingData.service}.`,
          performedBy: "Website visitor",
        });
        return { id: booking.id };
      }

      const [enquiry] = await db.insert(crmEnquiries).values({
        customerId: customer.id, subject: enquiryData.subject, message: enquiryData.message,
        source: "Website", priority: "normal",
      }).returning();
      await db.insert(crmActivities).values({
        entityType: "enquiry", entityId: enquiry.id, action: "created",
        description: `Website enquiry received from ${contact.name}.`,
        performedBy: "Website visitor",
      });
      return { id: enquiry.id };
    });

    // Save to the CRM first. Email is a notification and must not undo a saved booking.
    let emailSent = false;
    try {
      const { env } = await getCloudflareContext({ async: true });
      emailSent = await sendBookingNotification(env, {
        contact,
        bookingData: type === "booking" ? bookingData : enquiryData,
        recordId: saved.id,
        type,
      });
    } catch (emailContextError) {
      console.error("BioQuest email runtime context unavailable; CRM record is saved:", emailContextError);
    }

    return NextResponse.json({
      success: true,
      saved: true,
      emailSent,
      message: type === "booking"
        ? "Your appointment request has been received. Our team will contact you to confirm it."
        : "Thank you for contacting BioQuest. Your enquiry has been received.",
    }, { status: 201 });
  } catch (error) {
    console.error("Public CRM submission failed:", error);
    return fail("We could not submit your request right now. Please try again or contact us by phone.", 503);
  }
}
