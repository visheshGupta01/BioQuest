"use client";

import { useEffect, useState } from "react";

const fieldClass = "min-w-0 w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-bioquest-gold focus:ring-4 focus:ring-amber-100 disabled:opacity-60";

export default function BookingSection() {
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    const packageName = new URLSearchParams(window.location.search).get("package");
    if (packageName) {
      const select = document.getElementById("package-select");
      if (select) select.value = packageName;
    }
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const date = data.get("appointmentDate");
    const time = data.get("appointmentTime");
    const appointment = new Date(`${date}T${time}`);

    if (!date || !time || Number.isNaN(appointment.getTime())) {
      setError(true);
      setMessage("Please select a valid preferred date and time.");
      return;
    }

    setSubmitting(true);
    setError(false);
    setMessage("");
    try {
      const response = await fetch("/api/public/crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "booking", name: data.get("name"), phone: data.get("phone"),
          email: data.get("email"), service: data.get("service"),
          appointmentAt: appointment.toISOString(),
          instructions: `Collection: ${data.get("collectionType")}. Preferred window: ${time}.`,
          website: data.get("website"),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to submit your request.");
      setMessage(result.message || "Your appointment request has been received.");
      form.reset();
    } catch (submitError) {
      setError(true);
      setMessage(submitError.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="book" className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[28px] bg-bioquest-navy p-6 text-white shadow-2xl shadow-blue-950/15 transition duration-500 hover:shadow-[0_28px_70px_rgba(7,35,59,.25)] motion-safe:animate-bq-fade-up sm:p-9 lg:p-12">
          <div className="mb-3 text-xs font-extrabold uppercase tracking-[.16em] text-bioquest-gold">Plan your visit</div>
          <h2 className="max-w-2xl font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Book a test in a few easy steps.</h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-blue-100/80 sm:text-base">Tell us what you need and our team will contact you to confirm your appointment.</p>
          <form className="mt-7 grid gap-3 sm:grid-cols-2" onSubmit={handleSubmit}>
            <select className={`${fieldClass} transition duration-200 hover:border-slate-300`} id="package-select" name="service" defaultValue="" required>
              <option value="" disabled>Select a test or package</option>
              <option>Essential Health Checkup</option><option>Comprehensive Full Body Checkup</option><option>Advanced Wellness Checkup</option><option>Blood Test</option><option>Other diagnostic service</option>
            </select>
            <select className={fieldClass} name="collectionType" defaultValue="At a BioQuest centre"><option>At a BioQuest centre</option><option>Home sample collection</option></select>
            <input className={fieldClass} type="date" name="appointmentDate" min={new Date().toLocaleDateString("en-CA")} required />
            <select className={fieldClass} name="appointmentTime" defaultValue="" required><option value="" disabled>Preferred time</option><option value="07:00">Morning · 7–10 AM</option><option value="10:00">Midday · 10 AM–2 PM</option><option value="16:00">Evening · 4–8 PM</option></select>
            <input className={fieldClass} name="name" placeholder="Full name" autoComplete="name" maxLength={120} required />
            <input className={fieldClass} name="phone" type="tel" placeholder="Phone number" autoComplete="tel" maxLength={24} required />
            <input className={`${fieldClass} sm:col-span-2 transition duration-200 hover:border-slate-300`} name="email" type="email" placeholder="Email address (optional)" autoComplete="email" maxLength={254} />
            <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden"><label htmlFor="booking-website">Leave this field empty</label><input id="booking-website" name="website" tabIndex={-1} autoComplete="off" /></div>
            <button className="inline-flex min-h-12 items-center justify-center rounded-xl bg-bioquest-gold px-6 py-3 text-sm font-extrabold text-bioquest-navy shadow-lg transition hover:-translate-y-0.5 hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60" type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Request appointment →"}</button>
            <div className={`self-center text-sm sm:col-span-1 ${error ? "text-rose-200" : "text-blue-100"}`} role="status" aria-live="polite">{message}</div>
          </form>
        </div>
      </div>
    </section>
  );
}