"use client";

import { useEffect, useState } from "react";
import styles from "./ServicesDetailed.module.css";

const DEFAULT_SERVICES = [
  {
    id: "pathology", number: "01", name: "Pathology",
    headline: "Understanding Health Through Laboratory Analysis",
    image: "/images/services/path.jpeg", alt: "Pathology laboratory service",
    intro: "Examination of blood, urine and other body samples to help diagnose diseases and monitor overall health.",
    detail: "Pathology helps healthcare professionals understand the causes and progression of disease through the laboratory analysis of biological samples.",
    areas: ["Biological sample examination", "Routine diagnostic analysis", "Health monitoring support"],
    benefits: ["Supports clinical diagnosis", "Helps monitor health conditions", "Provides insights from biological samples"]
  },
  {
    id: "histopathology", number: "02", name: "Histopathology",
    headline: "Precision Diagnosis at the Tissue Level",
    image: "/images/services/histo.jpeg", alt: "Histopathology tissue slides for microscopic examination",
    intro: "Microscopic examination of tissue samples to help identify abnormal tissue changes and disease.",
    detail: "Histopathology supports the assessment of tissue structure and cellular changes, providing important information for clinical diagnosis.",
    areas: ["Tissue sample examination", "Microscopic tissue assessment", "Evaluation of abnormal tissue changes"],
    benefits: ["Helps identify tissue abnormalities", "Provides microscopic tissue insights", "Supports clinical assessment"]
  },
  {
    id: "molecular-biology", number: "03", name: "Molecular Biology",
    headline: "Advanced Diagnostics at the Molecular Level",
    image: "/images/services/mole.jpeg", alt: "Molecular biology laboratory testing equipment",
    intro: "DNA and RNA-based diagnostic methods used to investigate specific genetic material associated with disease.",
    detail: "Molecular diagnostic techniques analyse genetic material and can support the investigation of selected infections and molecular abnormalities.",
    areas: ["DNA and RNA analysis", "Molecular diagnostic methods", "Investigation of genetic material"],
    benefits: ["Examines specific genetic material", "Supports detailed molecular investigation", "Provides information for clinical assessment"]
  },
  {
    id: "microbiology", number: "04", name: "Microbiology",
    headline: "Understanding Microorganisms Through Laboratory Science",
    image: "/images/services/micro.jpeg", alt: "Microbiology laboratory with culture plates and microscope",
    intro: "Microbiology focuses on the study of microorganisms in clinical specimens to help investigate possible infectious causes of illness.",
    detail: "Depending on the tests available and the specimen submitted, microbiology methods may include microscopic examination, culture and other laboratory techniques. Results are interpreted alongside the patient's clinical information.",
    areas: ["Study of clinically relevant microorganisms", "Microscopic examination of specimens", "Culture-based laboratory methods"],
    benefits: ["Can help investigate suspected infections", "May support identification of microorganisms", "Can guide further clinical assessment"]
  }
];

const strengths = [
  ["01", "Diagnostic focus", "Services presented around clear laboratory disciplines and their role in clinical assessment."],
  ["02", "Thoughtful care", "A patient-focused approach to making diagnostic services easier to understand and access."],
  ["03", "Quality-minded process", "A commitment to careful laboratory processes and responsible communication."],
  ["04", "Convenient access", "Clear routes to enquire about services and arrange the next step."]
];

export default function ServicesDetailed() {
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [activeService, setActiveService] = useState(DEFAULT_SERVICES[0].id);

  useEffect(() => {
    let active = true;
    fetch("/api/public/site-content", { cache: "no-store" }).then((r) => r.json()).then((data) => {
      if (active && data.success && data.configured && Array.isArray(data.content?.services)) {
        const published = data.content.services.filter((item) => item.visible !== false);
        if (published.length) {
          const next = published.map((item, index) => {
            const fallback = DEFAULT_SERVICES[index % DEFAULT_SERVICES.length];
            const id = item.id || String(item.name || ("service-" + index)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
            return { ...fallback, id, number: String(index + 1).padStart(2, "0"), name: item.name || fallback.name, headline: item.headline || fallback.headline, image: item.image || fallback.image, intro: item.description || item.intro || fallback.intro, detail: item.detail || item.description || fallback.detail, areas: Array.isArray(item.features) && item.features.length ? item.features : fallback.areas, benefits: Array.isArray(item.benefits) && item.benefits.length ? item.benefits : fallback.benefits };
          });
          setServices(next);
          setActiveService(next[0].id);
        }
      }
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const nodes = services.map(({ id }) => document.getElementById(id)).filter(Boolean);
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add(styles.revealed));
      return;
    }
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add(styles.revealed);
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    const activeObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveService(visible.target.id);
    }, { rootMargin: "-22% 0px -58% 0px", threshold: [0, 0.15, 0.35, 0.6] });
    nodes.forEach((node) => {
      revealObserver.observe(node);
      activeObserver.observe(node);
    });
    return () => {
      revealObserver.disconnect();
      activeObserver.disconnect();
    };
  }, [services]);

  const jumpToService = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroImage} aria-hidden="true" />
        <div className={styles.heroShade} aria-hidden="true" />
        <div className={styles.heroContent}>
          <div className={styles.heroEyebrow}><span /> OUR DIAGNOSTIC EXPERTISE</div>
          <h1>Advanced Diagnostics.<br /><em>Exceptional Care.</em></h1>
          <h2>Explore Our Comprehensive Laboratory Services</h2>
          <p>Discover diagnostic services designed to support clinical assessment, informed decisions and better health management.</p>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <a href="/">Home</a><span>/</span><span aria-current="page">Services</span>
          </nav>
        </div>
        <div className={styles.heroAccent} aria-hidden="true">BIOQUEST <span>DIAGNOSTICS</span></div>
      </section>

      <nav className={styles.serviceNav} aria-label="Service categories">
        <div className={styles.navInner}>
          <span className={styles.navLabel}>EXPLORE SERVICES</span>
          {services.map((service) => (
            <button key={service.id} type="button" onClick={() => jumpToService(service.id)} className={activeService === service.id ? styles.active : ""} aria-current={activeService === service.id ? "location" : undefined}>
              {service.name}
            </button>
          ))}
        </div>
      </nav>

      <section className={styles.services} aria-label="Diagnostic services">
        <div className={styles.sectionIntro}>
          <span>OUR SERVICES</span>
          <h2>Laboratory expertise, explained.</h2>
          <p>Explore the diagnostic disciplines currently featured by BioQuest Diagnostics.</p>
        </div>
        <div className={styles.container}>
          {services.map((service, index) => (
            <article className={styles.serviceCard} id={service.id} key={service.id}>
              <div className={styles.photoWrap}>
                <img src={service.image} alt={service.alt} loading={index === 0 ? "eager" : "lazy"} />
                <span className={styles.photoNumber}>{service.number} <i>/ 04</i></span>
              </div>
              <div className={styles.content}>
                <div className={styles.cardEyebrow}>BIOQUEST DIAGNOSTICS <span>•</span> SERVICE {service.number}</div>
                <h2>{service.name}</h2>
                <h3 className={styles.headline}>{service.headline}</h3>
                <p className={styles.lead}>{service.intro}</p>
                <p className={styles.detail}>{service.detail}</p>
                <div className={styles.infoBlock}>
                  <h4>Diagnostic focus</h4>
                  <div className={styles.pills}>{service.areas.map((item) => <span key={item}>{item}</span>)}</div>
                </div>
                <div className={styles.infoBlock}>
                  <h4>How it helps</h4>
                  <ul>{service.benefits.map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul>
                </div>
                <a className={styles.learnLink} href="/#book">Enquire about this service <span aria-hidden="true">→</span></a>
              </div>
            </article>
          ))}
          <p className={styles.disclaimer}>Specific tests and service availability should be confirmed directly with BioQuest Diagnostics before booking.</p>
        </div>
      </section>

      <section className={styles.why}>
        <div className={styles.whyHeading}>
          <span>THE BIOQUEST APPROACH</span>
          <h2>Care shaped around confidence.</h2>
          <p>Clear information and a thoughtful diagnostic experience are important parts of every healthcare journey.</p>
        </div>
        <div className={styles.strengthGrid}>
          {strengths.map(([number, title, description]) => (
            <article className={styles.strength} key={number}>
              <span className={styles.strengthNumber}>{number}</span>
              <div className={styles.strengthIcon} aria-hidden="true">✳</div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.cta}>
        <div className={styles.ctaInner}>
          <div className={styles.ctaCopy}>
            <span>YOUR HEALTH, OUR PRIORITY</span>
            <h2>Your Health Deserves Precision.</h2>
            <p>Take a proactive step towards better health. Connect with BioQuest Diagnostics to explore available services and arrange your test.</p>
          </div>
          <div className={styles.ctaActions}>
            <a href="/#book" className={styles.primaryButton}>Book a Test <span aria-hidden="true">→</span></a>
            <a href="/#footer-contact" className={styles.secondaryButton}>Contact Us</a>
          </div>
        </div>
      </section>
    </main>
  );
}
