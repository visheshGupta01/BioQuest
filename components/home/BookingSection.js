"use client";

import { useEffect, useState } from "react";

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
          type: "booking",
          name: data.get("name"),
          phone: data.get("phone"),
          email: data.get("email"),
          service: data.get("service"),
          appointmentAt: appointment.toISOString(),
          instructions: `Collection: ${data.get("collectionType")}. Preferred window: ${time}.`,
          website: data.get("website"),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        if (process.env.NODE_ENV === "development" && result.debugReason) {
          console.error("[BioQuest booking] Server error reason:", result.debugReason);
          throw new Error(`${result.message || "Unable to submit your request."} (Development: ${result.debugReason})`);
        }
        throw new Error(result.message || "Unable to submit your request.");
      }
      setMessage(result.message || "Your appointment request has been received.");
      form.reset();
    } catch (submitError) {
      console.error("[BioQuest booking] Submission failed:", submitError);
      setError(true);
      setMessage(submitError.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="book">
      <div className="container">
        <div className="booking">
          <div className="eyebrow" style={{ color: "var(--gold)" }}>Plan your visit</div>
          <h2>Book a test in a few easy steps.</h2>
          <p>Tell us what you need and our team will contact you to confirm your appointment.</p>
          <form className="form" onSubmit={handleSubmit}>
            <select className="input" id="package-select" name="service" defaultValue="" required>
              <option value="" disabled>Select a test or package</option>
              <option>Essential Health Checkup</option>
              <option>Comprehensive Full Body Checkup</option>
              <option>Advanced Wellness Checkup</option>
              <option>Blood Test</option>
              <option>Other diagnostic service</option>
            </select>
            <select className="input" name="collectionType" defaultValue="" required>
              <option value="" disabled>Choose collection type</option>
              <option value="At a BioQuest centre">At a BioQuest centre</option>
              <option value="Home sample collection">Home sample collection</option>
            </select>
            <input className="input" type="date" name="appointmentDate" min={new Date().toLocaleDateString("en-CA")} required />
            <select className="input" name="appointmentTime" defaultValue="" required>
              <option value="" disabled>Preferred time</option>
              <option value="07:00">Morning · 7–10 AM</option>
              <option value="10:00">Midday · 10 AM–2 PM</option>
              <option value="16:00">Evening · 4–8 PM</option>
            </select>
            <input className="input" name="name" placeholder="Full name" autoComplete="name" maxLength={120} required />
            <input className="input" name="phone" type="tel" placeholder="Phone number" autoComplete="tel" maxLength={24} required />
            <input className="input full" name="email" type="email" placeholder="Email address (optional)" autoComplete="email" maxLength={254} />
            <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
              <label htmlFor="booking-website">Leave this field empty</label>
              <input id="booking-website" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            <button className="btn gold" type="submit" disabled={submitting}>
              {submitting ? "Submitting…" : "Request appointment →"}
            </button>
            <div role="status" aria-live="polite" style={{ alignSelf: "center", color: error ? "#ffb4ab" : "#d8e4ec", fontSize: "13px" }}>
              {message}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
