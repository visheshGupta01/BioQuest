"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./AboutPage.module.css";

const photo = (id, width = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;


const values = [
  { icon: "◎", title: "Our Mission", text: "To provide reliable, accessible and patient-focused diagnostic services that support early detection and informed healthcare decisions." },
  { icon: "◈", title: "Our Vision", text: "To become a trusted diagnostic healthcare provider through continuous improvement, technology and commitment to patient care." },
  { icon: "✦", title: "Our Values", text: "Accuracy and reliability · Patient-first approach · Professional integrity · Quality and safety · Continuous improvement · Compassionate healthcare." },
];
const advantages = [
  ["♡", "Patient-Focused Healthcare", "A thoughtful, respectful experience at every step."],
  ["✓", "Quality Laboratory Testing", "Careful processes designed to support dependable results."],
  ["⌁", "Modern Diagnostic Technology", "Technology-led testing and laboratory workflows."],
  ["✚", "Professional Laboratory Team", "A commitment to expertise, care and responsible practice."],
  ["◷", "Convenient Appointment Booking", "Clear ways to connect with the team and plan a visit."],
  ["＋", "Preventive Health Checkups", "Health packages that encourage proactive conversations about wellbeing."],
];

function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { setShown(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setShown(true); observer.disconnect(); }
    }, { threshold: 0.12 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`${styles.reveal} ${shown ? styles.revealed : ""} ${className}`}>{children}</div>;
}

export default function AboutPage() {
  const [activeImage, setActiveImage] = useState(-1);
  const [labGallery, setLabGallery] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    fetch("/api/public/site-content", { cache: "no-store" })
      .then((response) => response.json())
      .then((result) => {
        if (!alive || !result.success) return;
        const images = (result.content?.aboutGallery || []).filter((item) => item?.image && item?.title);
        if (images.length) setLabGallery(images);
      })
      .catch(() => {}).finally(() => { if (alive) setGalleryLoading(false); });
    return () => { alive = false; };
  }, []);
  useEffect(() => {
    const onKey = (event) => {
      if (activeImage < 0) return;
      if (event.key === "Escape") setActiveImage(-1);
      if (event.key === "ArrowRight") setActiveImage((value) => (value + 1) % labGallery.length);
      if (event.key === "ArrowLeft") setActiveImage((value) => (value - 1 + labGallery.length) % labGallery.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = activeImage >= 0 ? "hidden" : "";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [activeImage, labGallery.length]);

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroImage} />
        <div className={styles.heroShade} />
        <div className={styles.wrap}>
          <span className={styles.eyebrow}>ABOUT BIOQUEST DIAGNOSTICS</span>
          <h1>Precision in Diagnostics.<br /><em>Excellence in Healthcare.</em></h1>
          <p>Empowering healthier lives through reliable diagnostic services, modern technology and patient-focused care.</p>
          <span className={styles.tagline}>TEST TODAY <i>•</i> HEALTHIER TOMORROW</span>
        </div>
      </section>

      <section className={`${styles.section} ${styles.intro}`}>
        <div className={styles.wrap}>
          <Reveal className={styles.introGrid}>
            <div className={styles.introVisual}>
              <img src={photo("photo-1584982751601-97dcc096659c")} alt="Clinical laboratory environment" />
              
              <span className={styles.cornerMark} />
            </div>
            <div className={styles.introCopy}>
              <span className={styles.eyebrow}>OUR STORY</span>
              <h2>Welcome to <em>BioQuest Diagnostics</em></h2>
              <p><strong>BioQuest Diagnostics – A Unit of Apple Diagnostic</strong>, is a diagnostic and pathology laboratory focused on providing reliable laboratory testing and patient-centred healthcare services.</p>
              <p>Our approach combines laboratory technology, professional expertise and attention to quality to support informed healthcare decisions.</p>
              <p>We believe that preventive healthcare and timely diagnostic testing play an important role in building a healthier tomorrow. Our goal is to make diagnostic services accessible, convenient and dependable.</p>
              <Link className={styles.textLink} href="/services">Discover our diagnostic services <span>→</span></Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className={`${styles.section} ${styles.valuesSection}`}>
        <div className={styles.wrap}>
          <Reveal className={styles.sectionHead}>
            <span className={styles.eyebrow}>WHAT GUIDES US</span>
            <h2>Purpose at the heart of <em>every test.</em></h2>
            <p>Our mission, vision and values shape how we approach diagnostic care and every patient interaction.</p>
          </Reveal>
          <div className={styles.valuesGrid}>
            {values.map((item, index) => <Reveal key={item.title} className={styles.valueCard} >
              <div className={styles.valueIcon}>{item.icon}</div><span className={styles.cardIndex}>0{index + 1}</span>
              <h3>{item.title}</h3><p>{item.text}</p>
            </Reveal>)}
          </div>
        </div>
      </section>

      {(galleryLoading || labGallery.length > 0) && (
        <section className={`${styles.section} ${styles.gallerySection}`}>
          <div className={styles.wrap}>
            <Reveal className={styles.sectionHead}>
              <span className={styles.eyebrow}>A CLOSER LOOK</span>
              <h2>Our laboratory & <em>infrastructure.</em></h2>
              <p>Explore photographs published by BioQuest Diagnostics.</p>
            </Reveal>
            {galleryLoading ? (
              <div className="bq-loading-grid" role="status" aria-label="Loading laboratory gallery">
                {[0, 1, 2].map((item) => <div className="bq-loading-card" key={item}><div className="bq-skeleton bq-loading-image" /><div className="bq-skeleton bq-loading-line medium" /></div>)}
              </div>
            ) : (
              <div className={styles.galleryGrid}>
                {labGallery.map((item, index) => <button type="button" className={`${styles.galleryItem} ${index < 6 ? styles[`galleryItem${index + 1}`] : ""}`} key={item._id || item.title || item.image} onClick={() => setActiveImage(index)} aria-label={`Open photo: ${item.title}`}>
                  <img src={item.image} alt={item.alt || item.title} loading="lazy" decoding="async" />
                  <span>{item.title}</span>
                </button>)}
              </div>
            )}
          </div>
        </section>
      )}>



      <section className={`${styles.section} ${styles.whySection}`}>
        <div className={styles.wrap}>
          <Reveal className={styles.sectionHead}><span className={styles.eyebrow}>THE BIOQUEST APPROACH</span><h2>Why choose <em>BioQuest Diagnostics?</em></h2><p>We aim to make every step of the diagnostic experience clear, considered and patient-focused.</p></Reveal>
          <div className={styles.advantageGrid}>
            {advantages.map(([icon, title, text]) => <Reveal className={styles.advantageCard} key={title}><span>{icon}</span><h3>{title}</h3><p>{text}</p></Reveal>)}
          </div>
        </div>
      </section>

      <section className={styles.ctaSection}>
        <div className={styles.wrap}>
          <div className={styles.ctaBox}><div><span className={styles.eyebrow}>YOUR HEALTH, OUR PRIORITY</span><h2>Your Health Deserves <em>the Right Care.</em></h2><p>Discover our diagnostic services and preventive health packages designed to support your healthcare journey.</p></div>
            <div className={styles.ctaActions}><Link href="/services" className={styles.primaryButton}>Explore Services <span>→</span></Link><Link href="/health-packages" className={styles.lightButton}>View Health Packages</Link><Link href="/contact" className={styles.outlineButton}>Contact Us</Link></div>
          </div>
        </div>
      </section>

      {activeImage >= 0 && <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label="Laboratory photo gallery" onClick={() => setActiveImage(-1)}>
        <button className={styles.closeLightbox} onClick={() => setActiveImage(-1)} aria-label="Close gallery">×</button>
        <button className={styles.prevLightbox} onClick={(event) => { event.stopPropagation(); setActiveImage((activeImage - 1 + labGallery.length) % labGallery.length); }} aria-label="Previous image">‹</button>
        <figure onClick={(event) => event.stopPropagation()}><img src={labGallery[activeImage].image} alt={labGallery[activeImage].title} /><figcaption>{labGallery[activeImage].title}</figcaption></figure>
        <button className={styles.nextLightbox} onClick={(event) => { event.stopPropagation(); setActiveImage((activeImage + 1) % labGallery.length); }} aria-label="Next image">›</button>
      </div>}
    </main>
  );
}
