"use client";

import { useEffect, useState } from "react";

const slides = [
  { src: "/images/hero-slides/slide-1.webp", alt: "Clinical diagnostic laboratory with medical professionals and testing equipment" },
  { src: "/images/hero-slides/slide-2.webp", alt: "Modern laboratory workspace with scientific instruments and glassware" },
  { src: "/images/hero-slides/slide-3.webp", alt: "Laboratory scientist holding a flask for diagnostic analysis" },
];

export default function Hero() {
  const [active, setActive] = useState(0);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAnimate(true);
      setActive((current) => current + 1);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  const handleTransitionEnd = () => {
    if (active === slides.length) {
      setAnimate(false);
      setActive(0);
    }
  };

  const goToSlide = (index) => {
    setAnimate(true);
    setActive(index);
  };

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

        <div className="hero-art hero-slideshow" aria-label="BioQuest laboratory image slideshow">
          <div className="hero-slideshow-viewport">
            <div
              className={`hero-slideshow-track${animate ? " is-animated" : ""}`}
              style={{ transform: `translateX(-${active * 100}%)` }}
              onTransitionEnd={handleTransitionEnd}
            >
              {slides.map((slide, index) => (
                <img
                  className="hero-slideshow-image"
                  src={slide.src}
                  alt={slide.alt}
                  key={slide.src}
                  loading={index === 0 ? "eager" : "lazy"}
                />
              ))}
              <img
                className="hero-slideshow-image"
                src={slides[0].src}
                alt={slides[0].alt}
                aria-hidden="true"
              />
            </div>
          </div>
          <div className="hero-slideshow-dots" aria-label="Choose slideshow image">
            {slides.map((slide, index) => (
              <button
                key={slide.src}
                type="button"
                className={`hero-slideshow-dot${(active % slides.length) === index ? " is-active" : ""}`}
                onClick={() => goToSlide(index)}
                aria-label={`Show image ${index + 1}`}
                aria-current={(active % slides.length) === index ? "true" : undefined}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
