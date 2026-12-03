"use client";

import { useEffect, useRef, useState } from "react";

export const healthPackages = [
  {
    name: "Essential Health Checkup",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Healthcare professional preparing for a patient checkup",
    tests: ["Complete Blood Count (CBC)", "Blood Sugar Test", "Lipid Profile", "Urine Routine Examination"],
    note: "A thoughtful starting point for routine health monitoring."
  },
  {
    name: "Comprehensive Full Body Checkup",
    image: "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Modern diagnostic laboratory equipment",
    tests: ["Complete Blood Count (CBC)", "Liver Function Test", "Kidney Function Test", "Thyroid Profile", "Lipid Profile", "Blood Sugar Test"],
    note: "A broader look at key health markers in one package."
  },
  {
    name: "Advanced Wellness Checkup",
    image: "https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Advanced clinical diagnostic equipment",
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
      style={{
        "--card-index": index,
        "--tilt-x": `${tilt.x}deg`,
        "--tilt-y": `${tilt.y}deg`
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <img className="health-package-image" src={item.image} alt={item.imageAlt} loading="lazy" />
      <div className="health-package-shade" />
      <div className="health-package-content">
        <span className="health-package-index">0{index + 1} / BIOQUEST CARE</span>
        <h3>{item.name}</h3>
        <p className="health-package-note">{item.note}</p>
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
        <div className="health-packages-grid">
          {healthPackages.map((item, index) => (
            <PackageCard key={item.name} item={item} index={index} revealed={revealed} />
          ))}
        </div>
        {showMoreLink && (
          <div className="health-packages-more">
            <a href="/health-packages">View More Packages <span aria-hidden="true">→</span></a>
          </div>
        )}
      </div>
    </section>
  );
}
