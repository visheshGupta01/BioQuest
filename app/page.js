"use client";

export default function Home() {
  return (
    <>
      <div className="topbar">
        <div className="container">
          <span>
            <strong>New:</strong> Home sample collection now available in select
            locations
          </span>
          <span>Mon–Sat · 7:00 AM–8:00 PM</span>
        </div>
      </div>
      <header>
        <div className="container nav">
          <a className="brand" href="#home">
            <img src="bioquest-logo.svg" alt="BioQuest Diagnostics" />
          </a>
          <nav className="navlinks">
            <a href="#about">About</a>
            <a href="#services">Services</a>
            <a href="#packages">Packages</a>
            <a href="#collection">Home Collection</a>
            <a href="#doctors">For Doctors</a>
            <a href="#contact">Contact</a>
            <a href="#book" className="navcta">
              Book a Test →
            </a>
          </nav>
          <button className="menu" aria-label="Open menu">
            ☰
          </button>
        </div>
      </header>
      <main>
        <section className="hero" id="home">
          <div className="container">
            <div>
              <div className="eyebrow">
                Trusted diagnostics · Thoughtful care
              </div>
              <h1>
                Test Today <span>•</span>
                <br />
                Healthier Tomorrow
              </h1>
              <p>
                Reliable answers for better health decisions. From routine
                checkups to advanced diagnostics, BioQuest brings clarity closer
                to you.
              </p>
              <div className="buttons">
                <a className="btn primary" href="#book">
                  Book a Test <span>→</span>
                </a>
                <a className="btn gold" href="#packages">
                  View Test Packages
                </a>
                <a className="btn outline" href="#report">
                  Download Report
                </a>
              </div>
            </div>
            <div className="hero-art">
              <img
                className="photo"
                src="https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1000&q=85"
                alt="Laboratory professional working with diagnostic equipment"
              />
              <div className="floating">
                <span className="tick">✓</span>
                <span>
                  Accurate results.
                  <br />
                  <small>Care you can count on.</small>
                </span>
              </div>
            </div>
          </div>
        </section>
        <div className="trust">
          <div className="container">
            <p>Built around quality, speed, and a better patient experience.</p>
            <div className="stats">
              <div className="stat">
                <strong>50K+</strong>
                <span>Tests processed</span>
              </div>
              <div className="stat">
                <strong>99.2%</strong>
                <span>Quality score</span>
              </div>
              <div className="stat">
                <strong>24–48h</strong>
                <span>Typical turnaround</span>
              </div>
            </div>
          </div>
        </div>
        <section id="about">
          <div className="container split">
            <div>
              <div className="eyebrow">A smarter standard of care</div>
              <h2>Clarity that helps you move forward.</h2>
              <p>
                BioQuest Diagnostics is a modern medical laboratory built around
                one simple promise: make every result accurate, understandable,
                and useful. Our team combines advanced technology with a human
                approach so patients, doctors, and care teams can make confident
                next decisions.
              </p>
              <div className="checks">
                <div>
                  <span>✓</span> Quality assured testing
                </div>
                <div>
                  <span>✓</span> Patient-first service
                </div>
                <div>
                  <span>✓</span> Certified professionals
                </div>
                <div>
                  <span>✓</span> Secure reporting
                </div>
              </div>
              <a className="btn outline" href="#contact">
                Meet BioQuest →
              </a>
            </div>
            <img
              className="about-img"
              src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=85"
              alt="Modern diagnostic laboratory interior"
            />
          </div>
        </section>
        <section className="pale" id="services">
          <div className="container">
            <div className="section-head">
              <div>
                <div className="eyebrow">Our capabilities</div>
                <h2>Diagnostics made simpler.</h2>
              </div>
              <p>
                From everyday wellness to complex investigations, our services
                are designed for dependable answers and a smoother patient
                journey.
              </p>
            </div>
            <div className="service-grid">
              <div className="service">
                <div className="icon">◒</div>
                <b>Blood Tests</b>
                <p>Routine, preventive, and specialized blood work.</p>
              </div>
              <div className="service">
                <div className="icon">✚</div>
                <b>Complete Health Checkups</b>
                <p>Thoughtful panels that show the bigger picture.</p>
              </div>
              <div className="service">
                <div className="icon">⌬</div>
                <b>Biochemistry</b>
                <p>Reliable analysis for metabolic health.</p>
              </div>
              <div className="service">
                <div className="icon">◉</div>
                <b>Hematology</b>
                <p>Clear insights into blood and immune health.</p>
              </div>
              <div className="service">
                <div className="icon">⌁</div>
                <b>Microbiology</b>
                <p>Precision testing for infections and cultures.</p>
              </div>
              <div className="service">
                <div className="icon">◌</div>
                <b>Hormone Testing</b>
                <p>Support for endocrine and reproductive health.</p>
              </div>
              <div className="service">
                <div className="icon">⌁</div>
                <b>Genetic & Molecular</b>
                <p>Advanced testing for deeper answers.</p>
              </div>
              <div className="service">
                <div className="icon">+</div>
                <b>Preventive Packages</b>
                <p>Curated plans for every stage of life.</p>
              </div>
            </div>
          </div>
        </section>
        <section id="packages">
          <div className="container">
            <div className="section-head">
              <div>
                <div className="eyebrow">Choose your care path</div>
                <h2>Health packages for real life.</h2>
              </div>
              <p>
                Flexible starting points for preventive care, with the freedom
                to add what matters to you.
              </p>
            </div>
            <div className="package-grid">
              <div className="package">
                <h3>Essential Wellness</h3>
                <div className="price">
                  ₹ — <small>placeholder</small>
                </div>
                <ul>
                  <li>CBC & ESR</li>
                  <li>Blood sugar profile</li>
                  <li>Lipid profile</li>
                  <li>Liver & kidney screening</li>
                </ul>
                <a className="btn outline" href="#book">
                  Book package
                </a>
              </div>
              <div className="package featured">
                <span className="tag">Most chosen</span>
                <h3>Complete Care</h3>
                <div className="price">
                  ₹ — <small>placeholder</small>
                </div>
                <ul>
                  <li>Everything in Essential</li>
                  <li>Thyroid profile</li>
                  <li>Vitamin screening</li>
                  <li>Doctor-friendly summary</li>
                </ul>
                <a className="btn primary" href="#book">
                  Book package
                </a>
              </div>
              <div className="package">
                <h3>Family Protect</h3>
                <div className="price">
                  ₹ — <small>placeholder</small>
                </div>
                <ul>
                  <li>Custom family panels</li>
                  <li>Preventive risk markers</li>
                  <li>Home collection included</li>
                  <li>Priority support</li>
                </ul>
                <a className="btn outline" href="#book">
                  Book package
                </a>
              </div>
            </div>
          </div>
        </section>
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
                <select className="input">
                  <option>Select a test or package</option>
                  <option>Essential Wellness</option>
                  <option>Complete Care</option>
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
        <section id="report">
          <div className="container">
            <div className="report">
              <div>
                <div className="eyebrow">Your results, securely</div>
                <h2>Access your patient report.</h2>
                <p>
                  Enter your patient ID to continue to the secure report portal.
                </p>
              </div>
              <form
                className="report-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  document.getElementById("report-message").textContent =
                    "Demo mode: report access is ready to connect.";
                }}
              >
                <input className="input" placeholder="Patient ID" />
                <button className="btn primary">View report →</button>
              </form>
            </div>
            <div
              id="report-message"
              style={{
                textAlign: "center",
                color: "#9b7b22",
                marginTop: "12px",
                fontSize: "13px",
              }}
            ></div>
          </div>
        </section>
        <section className="pale" id="doctors">
          <div className="container split">
            <div>
              <div className="eyebrow">Built for care teams</div>
              <h2>Better support for every referral.</h2>
              <p>
                Give your patients a consistent experience from order to result.
                BioQuest supports doctors, hospitals, clinics, and corporate
                wellness teams with dependable diagnostics, clear reporting, and
                responsive coordination.
              </p>
              <div className="checks">
                <div>
                  <span>✓</span> Digital referrals
                </div>
                <div>
                  <span>✓</span> Custom panels
                </div>
                <div>
                  <span>✓</span> Priority coordination
                </div>
                <div>
                  <span>✓</span> Corporate wellness
                </div>
              </div>
              <a className="btn primary" href="#contact">
                Talk to our team →
              </a>
            </div>
            <img
              className="about-img"
              src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=85"
              alt="Healthcare professional consulting with a colleague"
            />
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
      </main>
      <footer className="footer">
        <div className="container">
          <img src="bioquest-logo.png" alt="BioQuest Diagnostics" />
          <small>
            © 2026 BioQuest Diagnostics. Placeholder content for launch
            planning. · Privacy · Terms
          </small>
        </div>
      </footer>
      <a
        className="whatsapp"
        href="https://wa.me/910000000000"
        aria-label="WhatsApp"
      >
        ◔
      </a>
    </>
  );
}
