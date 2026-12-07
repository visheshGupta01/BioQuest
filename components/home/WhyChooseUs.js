"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./WhyChooseUs.module.css";

function MedicalIcon({ type, className = "" }) {
  const common = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, className };
  const paths = {
    flask: <><path d="M9 3h6M10 3v6.2l-4.8 8.2A2.4 2.4 0 0 0 7.3 21h9.4a2.4 2.4 0 0 0 2.1-3.6L14 9.2V3"/><path d="M8 15h8"/></>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15m6-12v15"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    microscope: <><path d="m6 18 6-6m-3-9 5 5-3 3-5-5zM5 21h14M13 13l3 3"/><path d="M18 16a5 5 0 0 1-5 5"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-12 5 2 2 4-4"/></>,
    heart: <><path d="M20.8 8.7c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.5Z"/><path d="M3.5 12h4l2-3 3 6 2-3h6"/></>
  };
  return <svg {...common}>{paths[type]}</svg>;
}

function ClockIcon() {
  return (
    <svg className={styles.clockIcon} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="2.4" />
      <path d="M24 13v12l8 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 3v4M45 24h-4M24 45v-4M3 24h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function WhyChooseUs() {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [contact, setContact] = useState(null);
  const [features, setFeatures] = useState([]);
  const [contentLoading, setContentLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/public/site-content", { cache: "no-store" })
      .then((response) => response.json())
      .then((result) => {
        if (active && result.success) { setContact(result.content?.contact || {}); setFeatures(Array.isArray(result.content?.whyChooseFeatures) ? result.content.whyChooseFeatures : []); }
      })
      .catch(() => {}).finally(() => { if (active) setContentLoading(false); });
    return () => { active = false; };
  }, []);

  const formatTime = (value) => {
    if (!value) return "";
    const [hourText, minute] = value.split(":");
    const hour = Number(hourText);
    if (!Number.isFinite(hour)) return value;
    const suffix = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${String(displayHour).padStart(2, "0")}:${minute || "00"} ${suffix}`;
  };
  const displayHours = (hours) => {
    if (!hours) return "Please call to confirm";
    if (hours.closed) return "Closed";
    if (hours.open && hours.close) return `${formatTime(hours.open)} – ${formatTime(hours.close)}`;
    return "Please call to confirm";
  };
  const legacyHours = contact?.openingHours || [];
  const weekdays = contact?.weeklyHours || legacyHours.find((item) => item.day === "Monday") || legacyHours.find((item) => item.day !== "Sunday");
  const sunday = contact?.sundayHours || legacyHours.find((item) => item.day === "Sunday");
  const phone = contact?.phone || "";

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
    }, { threshold: 0.14 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className={`${styles.section} ${visible ? styles.visible : ""}`} aria-labelledby="why-choose-heading">
      <div className={styles.pattern} aria-hidden="true" />
      <div className={styles.inner}>
        <div className={styles.left}>
          <div className={styles.eyebrow}><span /> THE BIO-QUEST DIFFERENCE</div>
          <h2 id="why-choose-heading">Why Choose <span>Bio-Quest</span> Path Labs?</h2>
          <p className={styles.intro}>Thoughtful diagnostics, advanced technology and compassionate care — bringing confidence to every step of your health journey.</p>
          <div className={styles.features}>
            {features.map((feature, index) => (
              <div className={styles.feature} key={feature.title} style={{ "--item-index": index }}>
                <span className={styles.featureIcon}><MedicalIcon type={feature.icon} /></span>
                <span className={styles.featureTitle}>{feature.title}</span><span className={styles.featureDescription}>{feature.description}</span>
                <span className={styles.featureArrow} aria-hidden="true">↗</span>
              </div>
            ))}
          </div>
        </div>

        <aside className={styles.hoursCard} aria-label="Laboratory opening hours">
          {contentLoading && <div className="bq-loading-status" role="status"><span className="bq-loading-spinner" aria-hidden="true"/>Loading laboratory details…</div>}
          <div className={styles.hoursTop}>
            <span className={styles.clockWrap}><ClockIcon /></span>
            <span className={styles.openLabel}>LABORATORY HOURS</span>
          </div>
          <h3>Opening <span>Hours</span></h3>
          <p className={styles.hoursIntro}>We’re here when you need us.</p>
          <div className={styles.hoursList}>
            <div className={styles.hoursRow}>
              <span>Monday – Saturday</span>
              <strong>{displayHours(weekdays)}</strong>
            </div>
            <div className={styles.hoursRow}>
              <span>Sunday</span>
              <strong>{displayHours(sunday)}</strong>
            </div>
           </div>
          {phone && <a className={styles.callButton} href={`tel:${phone}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 1.8L7.1 10.4a16 16 0 0 0 6 6l1.9-1.9a2 2 0 0 1 1.8-.6l3 .5a2 2 0 0 1 2.2 2.5Z"/></svg>
            Call for Enquiry <span aria-hidden="true">→</span>
          </a>}
          <p className={styles.cardFoot}>Your health deserves timely attention.</p>
        </aside>
      </div>
    </section>
  );
}
