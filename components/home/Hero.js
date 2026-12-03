export default function Hero({ content }) {
  const hero = content || {};
  const heading = hero.heading || "Test Today • Healthier Tomorrow";
  const headingParts = heading.split("•");

  return (
    <section className="hero" id="home">
      <div className="container">
        <div>
          <div className="eyebrow">{hero.eyebrow || "Trusted diagnostics · Thoughtful care"}</div>
          <h1>
            {headingParts.length > 1 ? (
              <>{headingParts[0].trim()} <span>•</span><br />{headingParts.slice(1).join("•").trim()}</>
            ) : heading}
          </h1>
          <p>{hero.description || "Reliable answers for better health decisions. From routine checkups to advanced diagnostics, BioQuest brings clarity closer to you."}</p>
          <div className="buttons">
            <a className="btn primary" href={hero.primaryHref || "#book"}>
              {hero.primaryLabel || "Book a Test"} <span>→</span>
            </a>
            <a className="btn gold" href={hero.secondaryHref || "#packages"}>
              {hero.secondaryLabel || "View Test Packages"}
            </a>
          </div>
        </div>
        <div className="hero-art">
          <img className="photo" src={hero.image || "https://images.unsplash.com/photo-1602052577122-f73b9710adba?auto=format&fit=crop&w=1200&q=90"} alt={hero.imageAlt || "BioQuest diagnostic laboratory with professional testing equipment"} />
          <div className="floating"><span className="tick">✓</span><span>{hero.trustLine || "Accurate results."}<br /><small>{hero.trustSubline || "Care you can count on."}</small></span></div>
        </div>
      </div>
    </section>
  );
}
