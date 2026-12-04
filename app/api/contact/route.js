import { NextResponse } from "next/server";

export const runtime = "nodejs";

const rateLimit = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 4;

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

export async function POST(request) {
  try {
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 10000) return NextResponse.json({ error: "Your message is too large. Please shorten it and try again." }, { status: 413 });

    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (origin && host) {
      const originHost = new URL(origin).host;
      if (originHost !== host) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
    }

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const previous = rateLimit.get(ip);
    if (previous && now - previous.start < WINDOW_MS && previous.count >= MAX_REQUESTS) {
      return NextResponse.json({ error: "Too many enquiries have been sent from this connection. Please try again later or call us." }, { status: 429 });
    }
    if (!previous || now - previous.start >= WINDOW_MS) rateLimit.set(ip, { start: now, count: 1 });
    else rateLimit.set(ip, { ...previous, count: previous.count + 1 });

    const body = await request.json();
    // A hidden honeypot field catches simple automated form submissions.
    if (clean(body.website, 200)) return NextResponse.json({ error: "Unable to submit this enquiry." }, { status: 400 });
    const name = clean(body.name, 90);
    const phone = clean(body.phone, 20);
    const email = clean(body.email, 160);
    const type = clean(body.type, 80);
    const message = clean(body.message, 2000);

    const allowedTypes = ["General Enquiry", "Book a Laboratory Test", "Health Package Enquiry", "Appointment Booking", "Home Sample Collection Enquiry", "Test Report Enquiry", "Other"];
    if (name.length < 2 || !/^[+()\d\s.-]{8,20}$/.test(phone) || message.length < 10 || !allowedTypes.includes(type)) {
      return NextResponse.json({ error: "Please check your name, mobile number and message." }, { status: 400 });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const recipient = process.env.BIOQUEST_CONTACT_TO || "bioquestdiagnosticscenter@gmail.com";
    const sender = process.env.RESEND_FROM_EMAIL;
    if (!apiKey || !sender) {
      return NextResponse.json({ error: "The enquiry service is not configured yet. Please call or WhatsApp BioQuest directly." }, { status: 503 });
    }

    const html = `
      <h2>New BioQuest website enquiry</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Mobile:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email || "Not provided")}</p>
      <p><strong>Enquiry type:</strong> ${escapeHtml(type)}</p>
      <p><strong>Message:</strong></p><p>${escapeHtml(message).replace(/\r?\n/g, "<br>")}</p>
    `;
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
      console.error("BioQuest contact email provider returned", response.status);
      return NextResponse.json({ error: "We couldn't send your enquiry right now. Please call or WhatsApp the laboratory." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("BioQuest contact route error", error);
    return NextResponse.json({ error: "Something went wrong while sending your enquiry. Please try again." }, { status: 500 });
  }
}
