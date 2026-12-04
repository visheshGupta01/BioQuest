    export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="container">
        <div>
          <div className="eyebrow">Trusted diagnostics · Thoughtful care</div>
          <h1>
            Test Today <span>•</span>
            <br />
            Healthier Tomorrow
          </h1>
          <p>
            Reliable answers for better health decisions. From routine checkups
            to advanced diagnostics, BioQuest brings clarity closer to you.
          </p>
          <div className="buttons">
            <a className="btn primary" href="#book">
              Book a Test <span>→</span>
            </a>
            <a className="btn gold" href="#packages">
              View Test Packages
            </a>
          </div>
        </div>
        <div className="hero-art">
          <img
            className="photo"
            src="https://images.unsplash.com/photo-1602052577122-f73b9710adba?auto=format&fit=crop&w=1200&q=90"
            alt="BioQuest diagnostic laboratory with professional testing equipment"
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
  );
}
