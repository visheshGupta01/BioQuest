"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const defaultSlides = [
  { src: "/images/slideshow/slide1.jpeg", alt: "BioQuest Diagnostics laboratory testing and precision pathology services" },
  { src: "/images/slideshow/slide2.jpeg", alt: "BioQuest Diagnostics family health checkup campaign" },
  { src: "/images/slideshow/slide3.jpeg", alt: "BioQuest Diagnostics preventive health checkup campaign" }
];

export default function HeroSlideshow() {
  const [slides, setSlides] = useState(defaultSlides);
  const [slidesLoading, setSlidesLoading] = useState(true);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const rootRef = useRef(null);
  const touchStart = useRef(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/public/site-content", { cache: "no-store" }).then((response) => response.json()).then((data) => {
      if (!alive || !data.success || !data.configured || !Array.isArray(data.content?.slideshowImages)) return;
      const published = [...data.content.slideshowImages].filter((item) => item?.image && item.visible !== false).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)).map((item) => ({ src: item.image, alt: item.alt || item.title || "BioQuest Diagnostics highlight" }));
      setSlides(published);
      setActive(0);
    }).catch(() => {}).finally(() => { if (alive) setSlidesLoading(false); });
    return () => { alive = false; };
  }, []);

  const go = useCallback((direction) => { if (slides.length) setActive((current) => (current + direction + slides.length) % slides.length); }, [slides.length]);
  const select = (index) => setActive(index);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (!inView || paused || reducedMotion) return;
    const timer = window.setInterval(() => go(1), 5000);
    return () => window.clearInterval(timer);
  }, [inView, paused, reducedMotion, go]);

  const handleKeyDown = (event) => {
    if (event.key === "ArrowLeft") { event.preventDefault(); go(-1); }
    if (event.key === "ArrowRight") { event.preventDefault(); go(1); }
  };

  const handleTouchStart = (event) => { touchStart.current = event.touches[0].clientX; };
  const handleTouchEnd = (event) => {
    if (touchStart.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(delta) > 45) { go(delta < 0 ? 1 : -1); setPaused(true); }
    touchStart.current = null;
  };

  if (!slides.length) return null;

  return (
    <section
      ref={rootRef}
      className={`hero-slideshow-section ${inView ? "is-visible" : ""} ${slidesLoading ? "is-loading" : ""}`}
      aria-label="BioQuest highlights"
      aria-busy={slidesLoading}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      tabIndex={0}
    >
      <div className="container">
        <div className="slideshow-heading">
          <div className="eyebrow">BioQuest Diagnostics</div>
          <h2>Care that moves you forward.</h2>
        </div>
        <div className="hero-slideshow-stage">
          {slides.map((slide, index) => {
            const position = (index - active + slides.length) % slides.length;
            const side = position === 1 ? "right" : position === 2 ? "left" : "active";
            return (
              <button
                type="button"
                key={slide.src}
                className={`slideshow-slide is-${side}`}
                aria-label={side === "active" ? `Current slide ${index + 1} of ${slides.length}` : `Show slide ${index + 1}`}
                aria-current={side === "active" ? "true" : undefined}
                tabIndex={side === "active" ? 0 : -1}
                onClick={() => select(index)}
                style={{ "--slide-order": position }}
              >
                <img src={slide.src} alt={slide.alt} loading={index === 0 ? "eager" : "lazy"} />
              </button>
            );
          })}
        </div>
        <div className="slideshow-controls" aria-label="Slideshow controls">
          <button type="button" className="slideshow-arrow" onClick={() => { go(-1); setPaused(true); }} aria-label="Previous slide">←</button>
          <div className="slideshow-dots">
            {slides.map((slide, index) => (
              <button
                type="button"
                key={slide.src}
                className={`slideshow-dot ${active === index ? "is-active" : ""}`}
                onClick={() => { select(index); setPaused(true); }}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={active === index ? "true" : undefined}
              />
            ))}
          </div>
          <button type="button" className="slideshow-arrow" onClick={() => { go(1); setPaused(true); }} aria-label="Next slide">→</button>
        </div>
      </div>
    </section>
  );
}
