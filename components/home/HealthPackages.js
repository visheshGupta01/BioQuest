"use client";

import { useEffect, useRef, useState } from "react";

export const healthPackages = [
  {
    name: "Essential Health Checkup",
    tests: ["Complete Blood Count (CBC)", "Blood Sugar Test", "Lipid Profile", "Urine Routine Examination"],
    note: "A thoughtful starting point for routine health monitoring."
  },
  {
    name: "Comprehensive Full Body Checkup",
    tests: ["Complete Blood Count (CBC)", "Liver Function Test", "Kidney Function Test", "Thyroid Profile", "Lipid Profile", "Blood Sugar Test"],
    note: "A broader look at key health markers in one package."
  },
  {
    name: "Advanced Wellness Checkup",
    tests: ["Liver and Kidney Function Tests", "Thyroid Profile", "Vitamin D", "Vitamin B12", "HbA1c", "Lipid Profile"],
    note: "Expanded screening for a more detailed wellness overview."
  }
];

function PackageCard({ item, index, revealed }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef(null);

  const handlePointerMove = (event) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.matchMedia("(pointer: coarse)").matches) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    setTilt({ x: (0.5 - y) * 5, y: (x - 0.5) * 5 });
  };

  const bookPackage = () => {
    const select = document.getElementById("package-select");
    if (select) select.value = item.name;
    const bookingSection = document.getElementById("book");
    if (bookingSection) bookingSection.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.location.href = `/?package=${encodeURIComponent(item.name)}#book`;
  };

  return (
    <article
      ref={cardRef}
      className={`health-package-card ${revealed ? "is-revealed" : ""}`}
      style={{ "--card-index": index, "--tilt-x": `${tilt.x}deg`, "--tilt-y": `${tilt.y}deg` }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div className="health-package-content">
        <span className="health-package-index">0{index + 1} / BIOQUEST CARE</span>
        <h3>{item.name}</h3>
        <p className="health-package-note">{item.note}</p>
        {item.price && <p className="health-package-price">Price: {item.price}</p>}
        <ul>{item.tests.map((test) => <li key={test}>{test}</li>)}</ul>
        <button type="button" className="health-package-book" onClick={bookPackage}>
          Book Package <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  );
}

export default function HealthPackages({ showMoreLink = true }) {
  const sectionRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [managedPackages, setManagedPackages] = useState([]);
  const [packagesLoading, setPackagesLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/public/site-content", { cache: "no-store" }).then((r) => r.json()).then((data) => {
      if (active && data.success && data.configured && Array.isArray(data.content?.healthPackages)) {
        const published = data.content.healthPackages.filter((item) => item.visible !== false && item.featured === true);
        setManagedPackages(published.map((item) => ({ ...item, note: item.description || item.note || "", tests: Array.isArray(item.tests) ? item.tests : [] })));
      }
    }).catch(() => {}).finally(() => { if (active) setPackagesLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setRevealed(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="packages" className={`health-packages-section ${revealed ? "is-visible" : ""}`}>
      <div className="container">
        <div className="health-packages-heading">
          <span className="eyebrow">Preventive care, made simple</span>
          <h2>Our Health Packages</h2>
          <p>Comprehensive health checkups designed for a healthier tomorrow.</p>
        </div>
        {packagesLoading ? <div className="bq-loading-grid" role="status" aria-label="Loading featured health packages">{[0,1,2].map((item) => <div className="bq-loading-card" key={item}><div className="bq-skeleton bq-loading-image"/><div className="bq-skeleton bq-loading-line medium"/><div className="bq-skeleton bq-loading-line long"/><div className="bq-skeleton bq-loading-line short"/></div>)}</div> : managedPackages.length > 0 ? (
          <div className="health-packages-grid">
            {managedPackages.map((item, index) => <PackageCard key={item.name} item={item} index={index} revealed={revealed} />)}
          </div>
        ) : <p className="health-packages-empty">Contact our team for current health package information.</p>}
        {showMoreLink && (
          <div className="health-packages-more">
            <a href="/health-packages">View More Packages <span aria-hidden="true">→</span></a>
          </div>
        )}
      </div>
    </section>
  );
}