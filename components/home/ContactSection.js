export default function ContactSection() {
  return (
    <section className="contact" id="contact">
      <div className="container">
        <div className="section-head">
          <div><div className="eyebrow" style={{ color: "var(--gold)" }}>We’re here to help</div><h2>Let’s make your next step easier.</h2></div>
          <p>Use the placeholders below for now — they are ready to be replaced with your confirmed business details.</p>
        </div>
        <div className="contact-grid">
          <div className="contact-card">
            <h3>Contact BioQuest</h3><p>📍 Address placeholder, City, State — PIN</p><p>☎ +91 00000 00000</p><p>✉ hello@bioquest.example</p><p>◷ Monday–Saturday · 7:00 AM–8:00 PM</p>
            <a className="btn gold" href="mailto:hello@bioquest.example" style={{ marginTop: "12px" }}>Email our team →</a>
          </div>
          <div className="contact-card"><h3>Find a centre</h3><p>Google Maps location placeholder</p><div className="map">Map preview placeholder</div></div>
        </div>
      </div>
    </section>
  );
}