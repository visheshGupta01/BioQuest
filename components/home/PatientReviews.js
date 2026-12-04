"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Public CMS contract: GET /api/public/patient-reviews
 * Return { reviews: [{ id, name, text, rating, avatarUrl?, verified?,
 * source?: "google" | "website", date?, published: true }] }.
 * The public endpoint must return only patient-approved, published reviews.
 */
const SAMPLE_REVIEWS = [
  { id: "sample-01", name: "Sample Patient 01", text: "The staff were welcoming and guided me through the entire process. The experience felt smooth and well organised.", rating: 5, demo: true },
  { id: "sample-02", name: "Sample Patient 02", text: "Booking the test was straightforward, and I appreciated the clear instructions and professional service.", rating: 5, demo: true },
  { id: "sample-03", name: "Sample Patient 03", text: "A clean and comfortable centre with a helpful team. Everything was explained clearly from start to finish.", rating: 5, demo: true },
  { id: "sample-04", name: "Sample Patient 04", text: "The process was efficient and the staff were courteous. I had a reassuring experience during my visit.", rating: 5, demo: true },
  { id: "sample-05", name: "Sample Patient 05", text: "The team was attentive and made the diagnostic process easy to understand. Thank you for the care.", rating: 5, demo: true },
  { id: "sample-06", name: "Sample Patient 06", text: "Well managed service, friendly assistance and a smooth visit. I felt looked after throughout.", rating: 5, demo: true },
];

function getInitials(name = "") {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function GoogleReviewsMark() {
  return (
    <svg viewBox="0 0 48 48" role="img" aria-label="Google review" focusable="false">
      <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"/>
      <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"/>
      <path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z"/>
      <path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12Z"/>
    </svg>
  );
}

function ReviewCard({ review }) {
  const rating = Math.max(0, Math.min(5, Number(review.rating) || 0));
  const name = review.name || "Patient";
  return (
    <article className="patient-review-card">
      <span className="patient-review-quote" aria-hidden="true">“</span>
      <div className="patient-review-top">
        {review.avatarUrl ? (
          <img className="patient-review-avatar" src={review.avatarUrl} alt="" loading="lazy" />
        ) : (
          <span className="patient-review-avatar patient-review-initials" aria-hidden="true">{getInitials(name)}</span>
        )}
        <div className="patient-review-person">
          <strong>{name}</strong>
          {review.demo ? <span className="patient-review-demo">Demo content</span> : review.verified && <span className="patient-review-verified"><span aria-hidden="true">✓</span> Verified patient</span>}
        </div>
        {review.source === "google" && <span className="patient-review-google"><GoogleReviewsMark /></span>}
      </div>
      <div className="patient-review-stars" aria-label={`${rating} out of 5 stars`}>
        {"★".repeat(rating)}<span>{"☆".repeat(5 - rating)}</span>
      </div>
      <p className="patient-review-copy">{review.text}</p>
      {review.date && <time className="patient-review-date">{review.date}</time>}
    </article>
  );
}

export default function PatientReviews() {
  const sectionRef = useRef(null);
  const groupRef = useRef(null);
  const [reviews, setReviews] = useState(SAMPLE_REVIEWS);
  const [loading, setLoading] = useState(true);
  const [duration, setDuration] = useState(48);

  useEffect(() => {
    const controller = new AbortController();
    async function loadReviews() {
      try {
        const response = await fetch("/api/public/patient-reviews", {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("Patient reviews are unavailable");
        const payload = await response.json();
        const items = Array.isArray(payload) ? payload : payload.reviews;
        setReviews(Array.isArray(items)
          ? items.filter((review) => review && review.published === true && review.name && review.text)
          : []);
      } catch (error) {
        if (error.name !== "AbortError") setReviews(SAMPLE_REVIEWS);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadReviews();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group || reviews.length < 2) return;
    const updateDuration = () => {
      const width = group.getBoundingClientRect().width;
      // Keep the conveyor speed consistent at approximately 34px/second.
      if (width > 0) setDuration(Math.max(18, width / 34));
    };
    updateDuration();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateDuration);
    observer.observe(group);
    return () => observer.disconnect();
  }, [reviews]);

  const hasReviews = reviews.length > 0;

  return (
    <section id="patient-reviews" ref={sectionRef} className="patient-reviews-section" aria-labelledby="patient-reviews-title">
      <div className="container">
        <header className="patient-reviews-heading">
          <span className="eyebrow">Patient experiences</span>
          <h2 id="patient-reviews-title">What Our <span>Patients</span> Say</h2>
          <p>Your trust inspires us to deliver accurate diagnostics and exceptional care.</p>
        </header>

        {hasReviews ? (
          <div className="patient-reviews-viewport" aria-label="Patient testimonials">
            <div className="patient-reviews-track" style={{ "--review-marquee-duration": `${duration}s` }}>
              <div className="patient-reviews-group" ref={groupRef}>
                {reviews.map((review, index) => (
                  <ReviewCard key={review.id || `review-${index}`} review={review} />
                ))}
              </div>
              <div className="patient-reviews-group" aria-hidden="true">
                {reviews.map((review, index) => (
                  <ReviewCard key={`duplicate-${review.id || index}`} review={review} />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="patient-reviews-empty" role="status">
            <span className="patient-reviews-empty-mark" aria-hidden="true">“</span>
            <p>{loading ? "Loading patient experiences…" : "Patient stories will appear here soon."}</p>
            {!loading && <span>Only approved patient reviews are displayed.</span>}
          </div>
        )}
      </div>
    </section>
  );
}
