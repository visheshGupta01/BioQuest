"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Genuine laboratory photographs from the Unsplash and Pexels free-photo
// libraries. The original source pages identify these as free-to-use images.
const slides = [
  {
    id: "modern-pathology-laboratory",
    image: "https://images.pexels.com/photos/8442033/pexels-photo-8442033.jpeg?auto=compress&cs=tinysrgb&w=2600",
    alt: "Modern diagnostic laboratory workstation with microscope, sample vials and laboratory equipment",
    position: "70% center"
  },
  {
    id: "microscopic-examination",
    image: "https://images.unsplash.com/photo-1639772823907-a716be4bdecc?auto=format&fit=crop&fm=webp&w=2600&q=88",
    alt: "Laboratory professional examining a specimen with a microscope",
    position: "72% center"
  },
  {
    id: "blood-sample-testing",
    image: "https://images.pexels.com/photos/3908179/pexels-photo-3908179.jpeg?auto=compress&cs=tinysrgb&w=2600",
    alt: "Gloved laboratory technician preparing a blood sample and microscope slide for diagnostic testing",
    position: "72% center"
  },
  {
    id: "advanced-diagnostic-technology",
    image: "https://images.unsplash.com/photo-1578496479530-799fd6d0803a?auto=format&fit=crop&fm=webp&w=2600&q=88",
    alt: "Automated molecular diagnostics and high-throughput laboratory testing equipment",
    position: "72% center"
  }
];

const heroCopy = {
  label: "ADVANCED DIAGNOSTICS",
  lineOne: "Precision in Every Test.",
  lineTwo: "Confidence in Every Result.",
  description: "Advanced diagnostic solutions designed to support informed healthcare decisions and better health.",
  action: "Explore Our Services",
  href: "/services"
};

export default function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStart = useRef(null);

  const go = useCallback((direction) => {
    setActive((current) => (current + direction + slides.length) % slides.length);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setInterval(() => go(1), 5600);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, go]);

  useEffect(() => {
    // Decode all four photographs before their first transition to avoid blanks.
    slides.forEach((slide, index) => {
      if (index === 0) return;
      const image = new window.Image();
      image.decoding = "async";
      image.src = slide.image;
      image.decode?.().catch(() => {});
    });
  }, []);

  const handleKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    }
  };

  const handleTouchStart = (event) => {
    touchStart.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    if (touchStart.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(delta) > 48) go(delta < 0 ? 1 : -1);
    touchStart.current = null;
  };

  return (
    <section
      className="hero hero-fullscreen hero-premium"
      id="home"
      aria-label="BioQuest Path Labs highlights"
      aria-roledescription="carousel"
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      tabIndex={0}
    >
      <link rel="preload" as="image" href={slides[0].image} fetchPriority="high" />
      <div className="hero-background" aria-hidden="true">
        {slides.map((item, index) => (
          <div
            className={`hero-background-slide ${index === active ? "is-active" : "is-inactive"}`}
            key={item.id}
          >
            <img
              src={item.image}
              alt=""
              className="hero-background-image"
              style={{ objectPosition: item.position }}
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "low"}
              decoding="async"
            />
          </div>
        ))}
        <div className="hero-background-overlay" />
      </div>

      <div className="hero-content-wrap">
        <div className="hero-content">
          <div className="eyebrow hero-eyebrow">
            <span className="hero-eyebrow-mark" />
            {heroCopy.label}
          </div>
          <h1 className="hero-premium-heading">
            <span className="hero-heading-line hero-heading-line-one">{heroCopy.lineOne}</span>
            <span className="hero-heading-line hero-heading-line-two">{heroCopy.lineTwo}</span>
          </h1>
          <p className="hero-premium-description">{heroCopy.description}</p>
          <div className="hero-tagline">TEST TODAY <span>•</span> HEALTHIER TOMORROW</div>
          <div className="buttons hero-premium-actions">
            <a className="btn primary hero-premium-cta" href={heroCopy.href}>
              {heroCopy.action} <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>

      <div className="hero-premium-footer">
        <div className="hero-premium-credit">BIOQUEST PATH LABS</div>
        <div className="hero-fullscreen-dots" role="group" aria-label="Choose a hero background">
          {slides.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={`hero-fullscreen-dot ${active === index ? "is-active" : ""}`}
              onClick={() => setActive(index)}
              aria-label={`Show background photograph ${index + 1} of ${slides.length}`}
              aria-current={active === index ? "true" : undefined}
            />
          ))}
        </div>
        <button
          type="button"
          className="hero-slideshow-toggle"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? "Play slideshow" : "Pause slideshow"}
          aria-pressed={paused}
        >
          <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
          <span>{paused ? "Play" : "Pause"}</span>
        </button>
      </div>
      <span className="sr-only" aria-live="off" aria-atomic="true">
        Background photograph {active + 1} of {slides.length}
      </span>
    </section>
  );
}
