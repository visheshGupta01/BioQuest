"use client";

import { useEffect, useState } from "react";

const slides = [
  { src: "/images/hero_slideshow/slide_2.jpg", alt: "Clinical diagnostic laboratory with medical professionals and testing equipment" },
  { src: "/images/hero_slideshow/slide_4.jpg", alt: "Laboratory scientist holding a flask for diagnostic analysis" },
];

export default function Hero() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="hero hero-fullscreen" id="home" aria-label="BioQuest Path Labs introduction">
      <div className="hero-background" aria-hidden="true">
        {slides.map((slide, index) => (
          <div
            key={slide.src}
            className={`hero-background-slide${active === index ? " is-active" : index === (active + 1) % slides.length ? " is-next" : index === (active - 1 + slides.length) % slides.length ? " is-previous" : " is-hidden"}`}
            style={{ backgroundImage: `url("${slide.src}")` }}
          />
        ))}
        <div className="hero-background-overlay" />
      </div>

      <div className="hero-content-wrap">
        <div className="hero-content" key={active}>
          <div className="eyebrow hero-eyebrow">TRUSTED DIAGNOSTICS · THOUGHTFUL CARE</div>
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
      </div>

      <div className="hero-fullscreen-dots" aria-label="Choose hero background image">
        {slides.map((slide, index) => (
          <button
            key={slide.src}
            type="button"
            className={`hero-fullscreen-dot${active === index ? " is-active" : ""}`}
            onClick={() => setActive(index)}
            aria-label={`Show background image ${index + 1}`}
            aria-current={active === index ? "true" : undefined}
          />
        ))}
      </div>
    </section>
  );
}
