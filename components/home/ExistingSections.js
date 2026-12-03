"use client";
import { useEffect } from "react";
import AboutCarousel from "./AboutCarousel";
import ServicesBento from "./ServicesBento";
import HealthPackages from "./HealthPackages";
export default function ExistingSections(){
  useEffect(() => {
    const packageName = new URLSearchParams(window.location.search).get("package");
    if (packageName) {
      const select = document.getElementById("package-select");
      if (select) select.value = packageName;
    }
  }, []);
  return <>        <AboutCarousel />
        <ServicesBento />
        <HealthPackages />
        <section className="pale" id="collection">
          <div className="container">
            <div className="section-head">
              <div>
                <div className="eyebrow">Care, at your door</div>
                <h2>Home sample collection.</h2>
              </div>
              <p>
                No waiting rooms, no extra travel. Our trained phlebotomists
                come to you at a time that works for your routine.
              </p>
            </div>
            <div className="steps">
              <div className="step">
                <i>1</i>
                <h3>Choose your tests</h3>
                <p>Pick a package or tell us what you need help with.</p>
              </div>
              <div className="step">
                <i>2</i>
                <h3>Pick a time</h3>
                <p>Select your preferred date, window, and location.</p>
              </div>
              <div className="step">
                <i>3</i>
                <h3>Relax, we come to you</h3>
                <p>Get your sample collected safely and track your report.</p>
              </div>
            </div>
          </div>
        </section>
        <section id="book">
          <div className="container">
            <div className="booking">
              <div className="eyebrow" style={{ color: "var(--gold)" }}>
                Plan your visit
              </div>
              <h2>Book a test in a few easy steps.</h2>
              <p>
                Tell us what you need and our team will confirm your appointment
                shortly.
              </p>
              <form
                className="form"
                onSubmit={(event) => {
                  event.preventDefault();
                  document.getElementById("book-message").textContent =
                    "Thank you — your request is ready for confirmation.";
                }}
              >
                <select className="input" id="package-select" defaultValue="">
                  <option value="" disabled>Select a test or package</option>
                  <option>Essential Health Checkup</option>
                  <option>Comprehensive Full Body Checkup</option>
                  <option>Advanced Wellness Checkup</option>
                  <option>Blood Test</option>
                  <option>Other diagnostic service</option>
                </select>
                <select className="input">
                  <option>Choose collection type</option>
                  <option>At a BioQuest centre</option>
                  <option>Home sample collection</option>
                </select>
                <input className="input" type="date" />
                <select className="input">
                  <option>Preferred time</option>
                  <option>Morning · 7–10 AM</option>
                  <option>Midday · 10 AM–2 PM</option>
                  <option>Evening · 4–8 PM</option>
                </select>
                <input className="input" placeholder="Full name" />
                <input className="input" placeholder="Phone number" />
                <input
                  className="input full"
                  placeholder="Email address (optional)"
                />
                <button className="btn gold" type="submit">
                  Request appointment →
                </button>
                <div
                  id="book-message"
                  style={{
                    alignSelf: "center",
                    color: "#d8e4ec",
                    fontSize: "13px",
                  }}
                ></div>
              </form>
            </div>
          </div>
        </section>
        <section>
          <div className="container">
            <div className="section-head">
              <div>
                <div className="eyebrow">People behind the numbers</div>
                <h2>Trusted by patients and care teams.</h2>
              </div>
              <p>
                Real-world service, thoughtful support, and results that help
                people take the next step.
              </p>
            </div>
            <div className="quote-grid">
              <div className="quote">
                <div className="stars">★★★★★</div>
                <p>
                  “The booking was simple, the collection was on time, and the
                  report was easy to understand.”
                </p>
                <strong>— Patient testimonial placeholder</strong>
              </div>
              <div className="quote">
                <div className="stars">★★★★★</div>
                <p>
                  “A dependable partner for our referrals. Communication is
                  quick and the reporting is clear.”
                </p>
                <strong>— Physician testimonial placeholder</strong>
              </div>
              <div className="quote">
                <div className="stars">★★★★★</div>
                <p>
                  “Our wellness screening day felt organized and genuinely
                  patient-friendly from start to finish.”
                </p>
                <strong>— Corporate client placeholder</strong>
              </div>
            </div>
          </div>
        </section>
        <section className="contact" id="contact">
          <div className="container">
            <div className="section-head">
              <div>
                <div className="eyebrow" style={{ color: "var(--gold)" }}>
                  We’re here to help
                </div>
                <h2>Let’s make your next step easier.</h2>
              </div>
              <p>
                Use the placeholders below for now — they are ready to be
                replaced with your confirmed business details.
              </p>
            </div>
            <div className="contact-grid">
              <div className="contact-card">
                <h3>Contact BioQuest</h3>
                <p>📍 Address placeholder, City, State — PIN</p>
                <p>☎ +91 00000 00000</p>
                <p>✉ hello@bioquest.example</p>
                <p>◷ Monday–Saturday · 7:00 AM–8:00 PM</p>
                <a
                  className="btn gold"
                  href="mailto:hello@bioquest.example"
                  style={{ marginTop: "12px" }}
                >
                  Email our team →
                </a>
              </div>
              <div className="contact-card">
                <h3>Find a centre</h3>
                <p>Google Maps location placeholder</p>
                <div className="map">Map preview placeholder</div>
              </div>
            </div>
          </div>
        </section>
</>}