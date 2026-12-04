"use client";

import { useState } from "react";

const fieldClass = "w-full min-w-0 rounded-xl border border-white/15 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-bioquest-gold focus:ring-4 focus:ring-amber-100";

export default function ContactSection() {
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setSubmitting(true);
    setError(false);
    setMessage("");
    try {
      const response = await fetch("/api/public/crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "enquiry", name: data.get("name"), phone: data.get("phone"),
          email: data.get("email"), subject: data.get("subject"),
          message: data.get("message"), website: data.get("website"),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to send your message.");
      setMessage(result.message || "Your message has been sent.");
      form.reset();
    } catch (submitError) {
      setError(true);
      setMessage(submitError.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="bg-bioquest-navy py-16 text-white sm:py-20 lg:py-24" id="contact">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 flex animate-bq-fade-up flex-col justify-between gap-4 md:flex-row md:items-end">
          <div><div className="mb-2 text-xs font-extrabold uppercase tracking-[.16em] text-bioquest-gold">We’re here to help</div><h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Talk to the BioQuest team.</h2></div>
          <p className="max-w-md text-sm leading-7 text-blue-100/80 sm:text-base">Have a question about a test, package or appointment? Send us a message and our team will get back to you.</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/15 bg-white/5 p-6 transition duration-300 hover:-translate-y-1 hover:border-bioquest-gold/50 hover:bg-white/[.08] hover:shadow-xl sm:p-8">
            <h3 className="mb-4 text-lg font-bold text-bioquest-gold">How can we help?</h3>
            <p className="mb-4 text-sm leading-7 text-blue-100/85">Share your question and the best way to reach you. Your message will be sent directly to our team’s enquiry dashboard.</p>
            <p className="text-sm leading-7 text-blue-100/70">For your privacy, please do not include test results, diagnoses, prescriptions or other medical records in this form.</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/5 p-6 sm:p-8">
            <form className="grid gap-3 sm:grid-cols-2" onSubmit={handleSubmit}>
              <input className={`${fieldClass} transition duration-200 hover:border-slate-300`} name="name" placeholder="Full name" autoComplete="name" maxLength={120} required />
              <input className={fieldClass} name="phone" type="tel" placeholder="Phone number" autoComplete="tel" maxLength={24} required />
              <input className={`${fieldClass} sm:col-span-2 transition duration-200 hover:border-slate-300`} name="email" type="email" placeholder="Email address (optional)" autoComplete="email" maxLength={254} />
              <input className={`${fieldClass} sm:col-span-2`} name="subject" placeholder="What is your enquiry about?" maxLength={160} />
              <textarea className={`${fieldClass} resize-y sm:col-span-2`} name="message" placeholder="Write your message…" rows={4} maxLength={2000} required />
              <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden"><label htmlFor="contact-website">Leave this field empty</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>
              <button className="inline-flex min-h-12 items-center justify-center rounded-xl bg-bioquest-gold px-6 py-3 text-sm font-extrabold text-bioquest-navy transition hover:-translate-y-0.5 hover:bg-amber-300 disabled:opacity-60" type="submit" disabled={submitting}>{submitting ? "Sending…" : "Send enquiry →"}</button>
              <div className={`self-center text-sm ${error ? "text-rose-200" : "text-blue-100"}`} role="status" aria-live="polite">{message}</div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}