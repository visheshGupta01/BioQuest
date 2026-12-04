"use client";

import { useEffect } from "react";

export default function BookingSection() {
  useEffect(() => {
    const packageName = new URLSearchParams(window.location.search).get("package");
    if (packageName) {
      const select = document.getElementById("package-select");
      if (select) select.value = packageName;
    }
  }, []);

  return (
    <section id="book">
      <div className="container">
        <div className="booking">
          <div className="eyebrow" style={{ color: "var(--gold)" }}>Plan your visit</div>
          <h2>Book a test in a few easy steps.</h2>
          <p>Tell us what you need and our team will confirm your appointment shortly.</p>
          <form className="form" onSubmit={(event) => {
            event.preventDefault();
            document.getElementById("book-message").textContent = "Thank you — your request is ready for confirmation.";
          }}>
            <select className="input" id="package-select" defaultValue="">
              <option value="" disabled>Select a test or package</option>
              <option>Essential Health Checkup</option>
              <option>Comprehensive Full Body Checkup</option>
              <option>Advanced Wellness Checkup</option>
              <option>Blood Test</option>
              <option>Other diagnostic service</option>
            </select>
            <select className="input"><option>Choose collection type</option><option>At a BioQuest centre</option><option>Home sample collection</option></select>
            <input className="input" type="date" />
            <select className="input"><option>Preferred time</option><option>Morning · 7–10 AM</option><option>Midday · 10 AM–2 PM</option><option>Evening · 4–8 PM</option></select>
            <input className="input" placeholder="Full name" />
            <input className="input" placeholder="Phone number" />
            <input className="input full" placeholder="Email address (optional)" />
            <button className="btn gold" type="submit">Request appointment →</button>
            <div id="book-message" style={{ alignSelf: "center", color: "#d8e4ec", fontSize: "13px" }} />
          </form>
        </div>
      </div>
    </section>
  );
}