"use client";

import { useState } from "react";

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
          type: "enquiry",
          name: data.get("name"),
          phone: data.get("phone"),
          email: data.get("email"),
          subject: data.get("subject"),
          message: data.get("message"),
          website: data.get("website"),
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
    <section className="contact" id="contact">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="eyebrow" style={{ color: "var(--gold)" }}>We’re here to help</div>
            <h2>Talk to the BioQuest team.</h2>
          </div>
          <p>Have a question about a test, package or appointment? Send us a message and our team will get back to you.</p>
        </div>

        <div className="contact-grid">
          <div className="contact-card">
            <h3>How can we help?</h3>
            <p>Share your question and the best way to reach you. Your message will be sent directly to our team’s enquiry dashboard.</p>
            <p>For your privacy, please do not include test results, diagnoses, prescriptions or other medical records in this form.</p>
          </div>

          <div className="contact-card">
            <form className="form" onSubmit={handleSubmit} style={{ marginTop: 0 }}>
              <input className="input" name="name" placeholder="Full name" autoComplete="name" maxLength={120} required />
              <input className="input" name="phone" type="tel" placeholder="Phone number" autoComplete="tel" maxLength={24} required />
              <input className="input full" name="email" type="email" placeholder="Email address (optional)" autoComplete="email" maxLength={254} />
              <input className="input full" name="subject" placeholder="What is your enquiry about?" maxLength={160} />
              <textarea className="input full" name="message" placeholder="Write your message…" rows={4} maxLength={2000} required style={{ resize: "vertical" }} />
              <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
                <label htmlFor="contact-website">Leave this field empty</label>
                <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
              </div>
              <button className="btn gold" type="submit" disabled={submitting}>
                {submitting ? "Sending…" : "Send enquiry →"}
              </button>
              <div role="status" aria-live="polite" style={{ color: error ? "#ffb4ab" : "#d8e4ec", fontSize: "13px" }}>
                {message}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
