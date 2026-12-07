"use client";

import { useEffect, useRef, useState } from "react";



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
  const [managedStats, setManagedStats] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  useEffect(() => {
    let active = true;
    fetch("/api/public/site-content", { cache: "no-store" }).then((r) => r.json()).then((data) => {
      if (active && data.success && data.configured && Array.isArray(data.content?.trustStats)) {
        const published = data.content.trustStats.filter((item) => item.visible !== false && item.value !== "" && item.label);
        setManagedStats(published.sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)).map((item) => ({ ...item, value: Number(item.value) || 0, suffix: item.suffix || "" })));
      }
    }).catch(() => {}).finally(() => { if (active) setStatsLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(reduce.matches);
    const node = sectionRef.current;
    // CMS metrics arrive asynchronously. Re-run this effect after they render,
    // otherwise the ref is still null on the first mount and the counter stays at 0.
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
  }, [managedStats.length]);

  if (statsLoading) return <div className="bq-loading-status" role="status"><span className="bq-loading-spinner" aria-hidden="true"/>Loading BioQuest statistics…</div>;
  if (!managedStats.length) return null;

  return (
    <section
      ref={sectionRef}
      className={`stats-section stats-count-${managedStats.length} ${visible ? "is-visible" : ""}`}
      aria-label="BioQuest at a glance"
    >
      <div className="stats-bar">
        {managedStats.map((stat) => (
          <AnimatedStat
            key={stat.label}
            {...stat}
            active={visible}
            reducedMotion={reducedMotion}
          />
        ))}
      </div>
    </section>
  );
}
