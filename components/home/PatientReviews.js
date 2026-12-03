"use client";

import { useEffect, useRef, useState } from "react";

// These are fictional UI samples, not real patient testimonials.
// Replace them with patient-approved feedback before publishing as genuine reviews.
export const patientReviews = [
  { id: "sample-1", name: "Aarav S. (Sample)", rating: 5, text: "The booking process was simple, and the sample collection experience felt smooth and well organised." },
  { id: "sample-2", name: "Meera K. (Sample)", rating: 5, text: "The team explained the process clearly and made the overall diagnostic visit comfortable." },
  { id: "sample-3", name: "Rohan M. (Sample)", rating: 4, text: "A convenient experience with clear communication and an easy-to-follow report process." }
];

function ReviewCard({ review }) {
  const initials = review.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <article className="patient-review-card">
      <span className="patient-review-quote" aria-hidden="true">“</span>
      <div className="patient-review-top">
        <span className="patient-review-avatar patient-review-initials" aria-hidden="true">{initials}</span>
        <div className="patient-review-person"><strong>{review.name}</strong><span className="patient-review-sample-tag">Illustrative sample</span></div>
      </div>
      <div className="patient-review-stars" aria-label={\`\${review.rating} out of 5 sample stars\`}>
        {"★".repeat(Math.max(0, Math.min(5, review.rating || 0)))}
        <span>{"☆".repeat(5 - Math.max(0, Math.min(5, review.rating || 0)))}</span>
      </div>
      <p className="patient-review-copy">{review.text}</p>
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
  const stopDrag = () => { setDragging(false); setPaused(false); };

  return (
    <section ref={sectionRef} className={\`patient-reviews-section \${visible ? "is-visible" : ""}\`} aria-labelledby="patient-reviews-title">
      <div className="container">
        <header className="patient-reviews-heading">
          <span className="eyebrow">Patient experiences</span>
          <h2 id="patient-reviews-title">What Our <span>Patients</span> Say</h2>
          <p>Your trust inspires us to deliver accurate diagnostics and exceptional care.</p>
          <span className="patient-reviews-demo-note">Demo content · These sample comments are illustrative, not actual patient reviews.</span>
        </header>
        <div className={\`patient-reviews-viewport \${paused ? "is-paused" : ""} \${dragging ? "is-dragging" : ""}\`}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => { if (!dragging) setPaused(false); }}>
          <div ref={trackRef} className="patient-reviews-track"
            onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag}
            onPointerCancel={stopDrag} onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)} tabIndex={0}
            aria-label="Illustrative sample patient feedback. Use horizontal scrolling to browse.">
            {[0, 1].map((copy) => (
              <div className="patient-reviews-group" key={copy} aria-hidden={copy === 1}>
                {patientReviews.map((review) => <ReviewCard key={review.id + "-" + copy} review={review} />)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}