"use client";

import { useEffect, useState } from "react";
import styles from "./ServicesDetailed.module.css";

const services = [
  {
    id: "pathology",
    number: "01",
    name: "Pathology",
    image: "/images/services/path.jpeg",
    alt: "Pathology laboratory service",
    intro: "Examination of blood, urine and other body samples to help diagnose diseases and monitor overall health.",
    detail: "Pathology helps healthcare professionals understand the causes and progression of disease through the laboratory analysis of biological samples.",
    highlights: ["Biological sample examination", "Routine diagnostic analysis", "Health monitoring support"]
  },
  {
    id: "histopathology",
    number: "02",
    name: "Histopathology",
    image: "/images/services/histo.jpeg",
    alt: "Histopathology tissue slides for microscopic examination",
    intro: "Microscopic examination of tissue samples to help identify abnormal tissue changes and disease.",
    detail: "Histopathology supports the assessment of tissue structure and cellular changes, providing important information for clinical diagnosis.",
    highlights: ["Tissue sample examination", "Microscopic tissue assessment", "Evaluation of abnormal tissue changes"]
  },
  {
    id: "molecular-biology",
    number: "03",
    name: "Molecular Biology",
    image: "/images/services/mole.jpeg",
    alt: "Molecular biology laboratory testing equipment",
    intro: "DNA and RNA-based diagnostic methods used to investigate specific genetic material associated with disease.",
    detail: "Molecular diagnostic techniques analyse genetic material and can support the detection and investigation of selected infections and molecular abnormalities.",
    highlights: ["DNA and RNA analysis", "Molecular diagnostic methods", "Investigation of genetic material"]
  }
];

export default function ServicesDetailed() {
  const [activeService, setActiveService] = useState(services[0].id);

  useEffect(() => {
    const nodes = services.map(({ id }) => document.getElementById(id)).filter(Boolean);
    if (!nodes.length) return;\n    if (!("IntersectionObserver" in window)) {\n      nodes.forEach((node) => node.classList.add(styles.revealed));\n      return;\n    }
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add(styles.revealed);
          revealObserver.unobserve(entry.target);
        }
      });\n    }, { threshold: 0.12 });\n    nodes.forEach((node) => revealObserver.observe(node));\n    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveService(visible.target.id);
    }, { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.15, 0.35, 0.6] });
    nodes.forEach((node) => observer.observe(node));
    return () => { observer.disconnect(); revealObserver.disconnect(); };
  }, []);

  const jumpToService = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className={styles.page}>
      <section className={styles.intro}>
        <div className={styles.container}>
          <div className={styles.eyebrow}><span /> OUR EXPERTISE</div>
          <h1>Comprehensive Diagnostic <em>Services</em></h1>
          <p>Advanced diagnostic solutions for accurate results, early detection and better healthcare.</p>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <a href="/">Home</a><span>/</span><span aria-current="page">Services</span>
          </nav>
        </div>
      </section>

      <nav className={styles.serviceNav} aria-label="Service categories">
        <div className={styles.navInner}>
          <span className={styles.navLabel}>EXPLORE</span>
          {services.map((service) => (
            <button key={service.id} type="button" onClick={() => jumpToService(service.id)} className={activeService === service.id ? styles.active : ""} aria-current={activeService === service.id ? "location" : undefined}>
              {service.name}
            </button>
          ))}
        </div>
      </nav>

      <section className={styles.services} aria-label="Diagnostic services">
        <div className={styles.container}>
          {services.map((service, index) => (
            <article className={styles.serviceCard} id={service.id} key={service.id}>
              <div className={styles.photoWrap}>
                <img src={service.image} alt={service.alt} loading={index === 0 ? "eager" : "lazy"} />
                <span className={styles.photoNumber}>{service.number} / 03</span>
              </div>
              <div className={styles.content}>
                <div className={styles.cardEyebrow}>BIOQUEST DIAGNOSTICS <span>•</span> SERVICE {service.number}</div>
                <h2>{service.name}</h2>
                <p className={styles.lead}>{service.intro}</p>
                <p className={styles.detail}>{service.detail}</p>
                <h3>Service highlights</h3>
                <ul>{service.highlights.map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul>
                <a className={styles.learnLink} href="/#book">Enquire about this service <span aria-hidden="true">→</span></a>
              </div>
            </article>
          ))}
          <p className={styles.disclaimer}>Please contact BioQuest Diagnostics to confirm the availability and suitability of a specific test before booking.</p>
        </div>
      </section>

      <section className={styles.cta}>
        <div className={styles.ctaInner}>
          <div className={styles.ctaMark} aria-hidden="true">+</div>
          <div>
            <span>YOUR HEALTH, OUR PRIORITY</span>
            <h2>Take the First Step Towards Better Health</h2>
            <p>Explore our diagnostic services and book your laboratory tests with BioQuest Diagnostics.</p>
          </div>
          <div className={styles.ctaActions}>
            <a href="/#book" className={styles.primaryButton}>Book a Test <span aria-hidden="true">→</span></a>
            <a href="/#contact" className={styles.secondaryButton}>Contact Us</a>
          </div>
        </div>
      </section>
    </main>
  );
}
