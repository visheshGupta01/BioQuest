"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const slides = [
  {
    id: "advanced-diagnostics",
    image: "https://images.unsplash.com/photo-1758206523826-a65d4cf070aa?auto=format&fit=crop&fm=webp&w=2600&q=86",
    alt: "Medical laboratory specialist looking through a microscope in a diagnostic laboratory",
    position: "62% center",
    label: "ADVANCED DIAGNOSTICS",
    lineOne: "Precision in Every Test.",
    lineTwo: "Confidence in Every Result.",
    description: "Advanced diagnostic solutions designed to support informed healthcare decisions and better health.",
    action: "Explore Our Services",
    href: "/services",
    credit: "Photo: Navy Medicine / Unsplash"
  },
  {
    id: "preventive-healthcare",
    image: "https://images.unsplash.com/photo-1758691461957-474a7686e388?auto=format&fit=crop&fm=webp&w=2600&q=86",
    alt: "Doctor consulting with a patient in a bright modern medical office",
    position: "64% center",
    label: "PREVENTIVE HEALTHCARE",
    lineOne: "Your Health.",
    lineTwo: "Our Highest Priority.",
    description: "Discover comprehensive health checkup packages designed to support early detection and preventive healthcare.",
    action: "Explore Health Packages",
    href: "/health-packages",
    credit: "Photo: Vitaly Gariev / Unsplash"
  },
  {
    id: "laboratory-excellence",
    image: "https://images.unsplash.com/photo-1760074032551-fef8992ca72d?auto=format&fit=crop&fm=webp&w=2600&q=86",
    alt: "Laboratory specialists examining a blood sample in a test tube",
    position: "66% center",
    label: "LABORATORY EXCELLENCE",
    lineOne: "Advanced Science.",
    lineTwo: "Better Health Insights.",
    description: "Explore laboratory services that combine scientific expertise and modern diagnostic technology.",
    action: "Discover Our Services",
    href: "/services",
    credit: "Photo: Amari Shutters / Unsplash"
  },
  {
    id: "home-sample-collection",
    image: "https://images.pexels.com/videos/7659143/adult-beautiful-beauty-cancer-7659143.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1080&w=1920",
    alt: "Nurse collecting a blood sample from a patient during a home visit",
    position: "68% center",
    label: "HOME SAMPLE COLLECTION",
    lineOne: "Quality Healthcare.",
    lineTwo: "At Your Doorstep.",
    description: "Experience convenient home sample collection services designed around your comfort.",
    action: "Book Home Collection",
    href: "/#collection",
    credit: "Photo: Thirdman / Pexels"
  }
];

export default function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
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
    if (paused || hovered || focused || reducedMotion) return;
    const timer = window.setInterval(() => go(1), 5600);
    return () => window.clearInterval(timer);
  }, [paused, hovered, focused, reducedMotion, go]);

  useEffect(() => {
    // Warm the next images before they are needed to keep crossfades seamless.
    slides.forEach((slide, index) => {
      if (index === 0) return;
      const image = new window.Image();
      image.decoding = "async";
      image.src = slide.image;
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

  const slide = slides[active];

  return (
    <section
      className="hero hero-fullscreen hero-premium"
      id="home"
      aria-label="BioQuest Path Labs highlights"
      aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      tabIndex={0}
    >
      <link rel="preload" as="image" href={slides[0].image} fetchPriority="high" />
      <div className="hero-background" aria-hidden="true">
        {slides.map((item, index) => (
          <div className={`hero-background-slide ${index === active ? "is-active" : "is-inactive"}`} key={item.id}>
            <img
              src={item.image}
              alt=""
              className={`hero-background-image ${index === active ? "is-active" : ""}`}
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
        <div className="hero-content" key={slide.id}>
          <div className="eyebrow hero-eyebrow">
            <span className="hero-eyebrow-mark" />
            {slide.label}
          </div>
          <h1 className="hero-premium-heading">
            <span className="hero-heading-line hero-heading-line-one">{slide.lineOne}</span>
            <span className="hero-heading-line hero-heading-line-two">{slide.lineTwo}</span>
          </h1>
          <p className="hero-premium-description">{slide.description}</p>
          <div className="hero-tagline">TEST TODAY <span>•</span> HEALTHIER TOMORROW</div>
          <div className="buttons hero-premium-actions">
            <a className="btn primary hero-premium-cta" href={slide.href}>
              {slide.action} <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>

      <div className="hero-premium-footer">
        <div className="hero-premium-credit">{slide.credit}</div>
        <div className="hero-fullscreen-dots" role="group" aria-label="Choose a hero slide">
          {slides.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={`hero-fullscreen-dot ${active === index ? "is-active" : ""}`}
              onClick={() => setActive(index)}
              aria-label={`Show slide ${index + 1}: ${item.label}`}
              aria-pressed={active === index}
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
        Slide {active + 1} of {slides.length}: {slide.label}. {slide.lineOne} {slide.lineTwo}
      </span>
    </section>
  );
}
