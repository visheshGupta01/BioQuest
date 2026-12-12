import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { withPostgres } from "../../../lib/postgres";
import { crmCustomers, crmEnquiries, crmActivities } from "../../../db/schema";

export const dynamic = "force-dynamic";

const rateLimit = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 4;

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

function failure(message, status) {
  return NextResponse.json({
    ok: false,
    error: message,
  }, { status });
}

export async function POST(request) {
  try {
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 10000) {
      return failure("Your message is too large. Please shorten it and try again.", 413);
    }

    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (origin && host) {
      let originHost;
      try {
        originHost = new URL(origin).host;
      } catch {
        return failure("Request could not be verified.", 403);
      }
      if (originHost !== host) return failure("Request could not be verified.", 403);
    }

    const ip = request.headers.get("cf-connecting-ip")
      || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      || "unknown";
    const now = Date.now();
    // Keep the best-effort isolate-local map bounded; Cloudflare edge throttling
    // remains the required global control for production traffic.
    if (rateLimit.size > 1000) {
      for (const [key, entry] of rateLimit) {
        if (now - entry.start >= WINDOW_MS) rateLimit.delete(key);
      }
    }
    const previous = rateLimit.get(ip);
    if (previous && now - previous.start < WINDOW_MS && previous.count >= MAX_REQUESTS) {
      return failure("Too many enquiries have been sent from this connection. Please try again later or call us.", 429);
    }
    if (!previous || now - previous.start >= WINDOW_MS) rateLimit.set(ip, { start: now, count: 1 });
    else rateLimit.set(ip, { ...previous, count: previous.count + 1 });

    let body;
    try {
      body = await request.json();
    } catch {
      return failure("Invalid enquiry details. Please check the form and try again.", 400);
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return failure("Invalid enquiry details. Please check the form and try again.", 400);
    }

    // A hidden honeypot field catches simple automated form submissions.
    if (clean(body.website, 200)) return failure("Unable to submit this enquiry.", 400);

    const name = clean(body.name, 90);
    const phone = clean(body.phone, 20);
    const email = clean(body.email, 160).toLowerCase();
    const type = clean(body.type, 80);
    const message = clean(body.message, 2000);

    const allowedTypes = [
      "General Enquiry",
      "Book a Laboratory Test",
      "Health Package Enquiry",
      "Appointment Booking",
      "Home Sample Collection Enquiry",
      "Test Report Enquiry",
      "Other",
    ];

    if (name.length < 2 || !/^[+()\d\s.-]{8,20}$/.test(phone) || message.length < 10 || !allowedTypes.includes(type)) {
      return failure("Please check your name, mobile number and message.", 400);
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return failure("Please enter a valid email address.", 400);
    }

    // Save the enquiry first so it is retained in the CRM even if the email provider is unavailable.
    let enquiry;
    try {
      enquiry = await withPostgres(async ({ db }) => {
        const now = new Date();
        const [customer] = await db.insert(crmCustomers).values({
          name, phone, email, source: "Website", lastContactAt: now, updatedAt: now,
        }).onConflictDoUpdate({
          target: crmCustomers.phone,
          set: { name, email, source: "Website", lastContactAt: now, updatedAt: now },
        }).returning();

        const [savedEnquiry] = await db.insert(crmEnquiries).values({
          customerId: customer.id, subject: type, message, source: "Website", priority: "normal",
        }).returning();

        await db.insert(crmActivities).values({
          entityType: "enquiry", entityId: savedEnquiry.id, action: "created",
          description: `Website enquiry received from ${name}: ${type}.`,
          performedBy: "Website visitor",
        });
        return savedEnquiry;
      });
    } catch (error) {
      console.error("BioQuest contact CRM save failed:", error);
      return failure(
        "We couldn't save your enquiry right now. Please try again or contact the laboratory by phone.",
        503,
        error
      );
    }

    // Email is a notification; a mail failure must not discard the CRM enquiry.
    let env = {};
    try {
      ({ env } = await getCloudflareContext({ async: true }));
    } catch (contextError) {
      console.error("BioQuest contact email runtime context unavailable; CRM enquiry is saved:", contextError);
    }
    const apiKey = env.RESEND_API_KEY || process.env.RESEND_API_KEY;
    const recipient = env.ADMIN_EMAIL || process.env.ADMIN_EMAIL;
    const sender = env.RESEND_FROM || process.env.RESEND_FROM;

    if (!apiKey || !sender || !recipient) {
      console.error("BioQuest contact email is not configured. CRM enquiry saved:", String(enquiry.id));
      return NextResponse.json({
        ok: true,
        saved: true,
        emailSent: false,
        message: "Your enquiry has been received and saved. Our team can see it in the admin system; please call us if your request is urgent.",
      }, { status: 201 });
    }

    const html = `
      <h2>New BioQuest website enquiry</h2>
      <p><strong>CRM enquiry ID:</strong> ${escapeHtml(String(enquiry.id))}</p>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Mobile:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email || "Not provided")}</p>
      <p><strong>Enquiry type:</strong> ${escapeHtml(type)}</p>
      <p><strong>Message:</strong></p><p>${escapeHtml(message).replace(/\r?\n/g, "<br>")}</p>
    `;

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: sender,
          to: [recipient],
          reply_to: email || undefined,
          subject: `BioQuest website enquiry — ${type}`,
          html,
        }),
        cache: "no-store",
      });

      if (!response.ok) {
        const providerError = await response.text().catch(() => "");
        console.error("BioQuest contact email provider returned", response.status, providerError.slice(0, 500));
        return NextResponse.json({
          ok: true,
          saved: true,
          emailSent: false,
          message: "Your enquiry has been saved successfully. Email notification could not be sent, but the team can see it in the admin CRM.",
        }, { status: 201 });
      }
    } catch (error) {
      console.error("BioQuest contact email request failed:", error);
      return NextResponse.json({
        ok: true,
        saved: true,
        emailSent: false,
        message: "Your enquiry has been saved successfully. Email notification could not be sent, but the team can see it in the admin CRM.",
      }, { status: 201 });
    }

    return NextResponse.json({
      ok: true,
      saved: true,
      emailSent: true,
      message: "Thank you. Your enquiry has been received, saved and sent to the BioQuest team.",
    }, { status: 201 });
  } catch (error) {
    console.error("BioQuest contact route error:", error);
    return failure("Something went wrong while submitting your enquiry. Please try again.", 500, error);
  }
}
