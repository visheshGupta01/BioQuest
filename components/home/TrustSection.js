"use client";

import { useEffect, useRef, useState } from "react";

const stats = [
  { value: 12000, suffix: "+", label: "Tests completed" },
  { value: 100, suffix: "%", label: "Accuracy rate" },
  { value: 25, suffix: "+", label: "Test categories" },
  { value: 24, suffix: "/7", label: "Care support" },
];

function AnimatedStat({ value, suffix, label, active, reducedMotion }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (reducedMotion) {
      setCount(value);
      return;
    }

    let frame;
    const duration = 1500;
    let start;
    const animate = (timestamp) => {
      if (start === undefined) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setCount(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [active, reducedMotion, value]);

  return (
    <div className="stats-bar-item">
      <div className="stats-bar-value" aria-label={`${value}${suffix}`}>
        {count.toLocaleString("en-IN")}
        <span>{suffix}</span>
      </div>
      <div className="stats-bar-label">{label}</div>
    </div>
  );
}

export default function TrustSection() {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [managedStats, setManagedStats] = useState(null);
  useEffect(() => {
    let active = true;
    fetch("/api/public/site-content", { cache: "no-store" }).then((r) => r.json()).then((data) => {
      if (active && data.success && data.configured && Array.isArray(data.content?.trustStats)) {
        const published = data.content.trustStats.filter((item) => item.visible === true);
        setManagedStats(published.sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)).map((item) => ({ ...item, value: Number(item.value) || 0, suffix: item.suffix || "" })));
      }
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(reduce.matches);
    const node = sectionRef.current;
    if (!node) return;
    if (reduce.matches || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`stats-section ${visible ? "is-visible" : ""}`}
      aria-label="BioQuest at a glance"
    >
      <div className="stats-bar">
        {(managedStats || stats).map((stat) => (
          <AnimatedStat
            key={stat.label}
            {...stat}
            active={visible}
            reducedMotion={reducedMotion}
          />
        ))}
      </div>
      {!managedStats && <p className="stats-demo-note">Illustrative demo figures — replace with verified BioQuest data before publishing.</p>}
    </section>
  );
}
