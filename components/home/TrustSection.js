"use client";

import { useEffect, useRef, useState } from "react";

const trustItems = [
  {
    title: "Advanced Diagnostic Technology",
    description: "Modern laboratory equipment and advanced testing techniques.",
    icon: "technology"
  },
  {
    title: "Quality & Accuracy",
    description: "Reliable diagnostic testing with a focus on precision.",
    icon: "quality"
  },
  {
    title: "Home Sample Collection",
    description: "Convenient sample collection at your doorstep.",
    icon: "home"
  },
  {
    title: "Timely Test Reports",
    description: "Efficient processing and timely delivery of reports.",
    icon: "reports"
  },
  {
    title: "Expert Diagnostic Support",
    description: "Professional assistance for your diagnostic needs.",
    icon: "support"
  }
];

function TrustIcon({ name }) {
  const common = {
    width: 34, height: 34, viewBox: "0 0 40 40",
    fill: "none", stroke: "currentColor", strokeWidth: 1.8,
    strokeLinecap: "round", strokeLinejoin: "round",
    "aria-hidden": true
  };

  switch (name) {
    case "technology":
      return <svg {...common}><path d="M20 4 7 9v9c0 8 5.5 13.5 13 18 7.5-4.5 13-10 13-18V9L20 4Z"/><path d="m13 20 4.5 4.5L27 15"/><path d="M20 10v4"/></svg>;
    case "quality":
      return <svg {...common}><path d="M20 4 7 9v9c0 8 5.5 13.5 13 18 7.5-4.5 13-10 13-18V9L20 4Z"/><path d="m12.5 20 5 5 10-11"/></svg>;
    case "home":
      return <svg {...common}><path d="m5 18 15-12 15 12"/><path d="M9 16v17h22V16"/><path d="M16 33V22h8v11"/><path d="M29 9V5h4v7"/></svg>;
    case "reports":
      return <svg {...common}><path d="M11 5h13l7 7v23H11z"/><path d="M24 5v8h7M16 20h10M16 25h10M16 30h7"/><path d="m5 12 3-3"/></svg>;
    default:
      return <svg {...common}><path d="M7 22v-3a13 13 0 0 1 26 0v3"/><path d="M7 21H5a3 3 0 0 0-3 3v5a3 3 0 0 0 3 3h4V21H7ZM33 21h2a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h-4V21h2Z"/><path d="M30 32c-1.5 3-5 4-10 4"/></svg>;
  }
}

export default function TrustSection() {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.18 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`trust-reliability ${visible ? "is-visible" : ""}`}
      aria-labelledby="trust-reliability-title"
    >
      <div className="trust-reliability-inner container">
        <div className="trust-reliability-heading">
          <span className="trust-kicker">The BioQuest promise</span>
          <h2 id="trust-reliability-title">Care you can count on.</h2>
          <p>Thoughtful diagnostics, dependable service and support at every step.</p>
        </div>
        <div className="trust-points">
          {trustItems.map((item, index) => (
            <article className="trust-point" key={item.title} style={{ "--trust-index": index }}>
              <span className="trust-point-icon"><TrustIcon name={item.icon} /></span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
