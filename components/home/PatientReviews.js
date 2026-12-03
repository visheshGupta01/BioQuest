"use client";

import { useEffect, useRef, useState } from "react";

// Add only approved, genuine patient feedback here (or connect this array to the CMS/API).
// Do not mark a review as verified or Google-sourced unless its source has been confirmed.
export const patientReviews = [];

function ReviewCard({ review }) {
  const initials = review.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <article className="patient-review-card">
      <span className="patient-review-quote" aria-hidden="true">“</span>
      <div className="patient-review-top">
        {review.photo ? (
          <img className="patient-review-avatar" src={review.photo} alt="" loading="lazy" />
        ) : (
          <span className="patient-review-avatar patient-review-initials" aria-hidden="true">{initials}</span>
        )}
        <div className="patient-review-person">
          <strong>{review.name}</strong>
          {review.verified && <span className="patient-review-verified">✓ Verified patient</span>}
        </div>
        {review.source === "google" && (
          <span className="patient-review-google" aria-label="Google review">
            <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z"/><path fill="#EA4335" d="M24 11.9c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.8 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3c1.6-4.9 6.1-8.5 11.4-8.5Z"/></svg>
          </span>
        )}
      </div>
      <div className="patient-review-stars" aria-label={`${review.rating} out of 5 stars`}>
        {"★".repeat(Math.max(0, Math.min(5, review.rating || 0)))}
        <span>{"☆".repeat(5 - Math.max(0, Math.min(5, review.rating || 0)))}</span>
      </div>
      <p className="patient-review-copy">{review.text}</p>
      {review.date && <time className="patient-review-date">{review.date}</time>}
    </article>
  );
}

export default function PatientReviews() {
  const trackRef = useRef(null);
  const sectionRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ x: 0, left: 0 });

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.1 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const startDrag = (event) => {
    if (!trackRef.current || event.pointerType === "touch") return;
    drag.current = { x: event.clientX, left: trackRef.current.scrollLeft };
    setDragging(true);
    setPaused(true);
    trackRef.current.setPointerCapture?.(event.pointerId);
  };
  const moveDrag = (event) => {
    if (!dragging || !trackRef.current) return;
    trackRef.current.scrollLeft = drag.current.left - (event.clientX - drag.current.x);
  };
  const stopDrag = () => {
    setDragging(false);
    setPaused(false);
  };

  return (
    <section ref={sectionRef} className={`patient-reviews-section ${visible ? "is-visible" : ""}`} aria-labelledby="patient-reviews-title">
      <div className="container">
        <header className="patient-reviews-heading">
          <span className="eyebrow">Patient experiences</span>
          <h2 id="patient-reviews-title">What Our <span>Patients</span> Say</h2>
          <p>Your trust inspires us to deliver accurate diagnostics and exceptional care.</p>
        </header>
        {patientReviews.length > 0 ? (
          <div
            className={`patient-reviews-viewport ${paused ? "is-paused" : ""} ${dragging ? "is-dragging" : ""}`}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => { if (!dragging) setPaused(false); }}
          >
            <div
              ref={trackRef}
              className="patient-reviews-track"
              onPointerDown={startDrag}
              onPointerMove={moveDrag}
              onPointerUp={stopDrag}
              onPointerCancel={stopDrag}
              onFocusCapture={() => setPaused(true)}
              onBlurCapture={() => setPaused(false)}
              tabIndex={0}
              aria-label="Patient testimonials. Use horizontal scrolling to browse."
            >
              {[0, 1].map((copy) => (
                <div className="patient-reviews-group" key={copy} aria-hidden={copy === 1}>
                  {patientReviews.map((review, index) => (
                    <ReviewCard key={`${review.id || review.name}-${index}`} review={review} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="patient-reviews-empty">
            <span className="patient-reviews-empty-mark">“</span>
            <p>Patient stories will appear here soon.</p>
            <span>We publish genuine feedback only, with permission.</span>
          </div>
        )}
      </div>
    </section>
  );
}
