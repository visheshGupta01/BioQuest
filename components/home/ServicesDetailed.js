"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./ServicesDetailed.module.css";



function mergePublishedServices(services = [], detailedServices = []) {
  const byId = new Map();
  [...detailedServices, ...services].forEach((item, index) => {
    if (!item) return;
    const id = item.id || String(item.name || `service-${index}`).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const merged = { ...(byId.get(id) || {}), ...item };
    byId.set(id, {
      ...merged,
      id,
      headline: merged.headline || merged.name || "",
      intro: merged.intro || merged.description || "",
      detail: merged.detail || "",
      areas: Array.isArray(merged.areas) ? merged.areas : (Array.isArray(merged.features) ? merged.features : []),
      tests: Array.isArray(merged.tests) ? merged.tests : [],
      benefits: Array.isArray(merged.benefits) ? merged.benefits : []
    });
  });
  return [...byId.values()].filter((service) => service.visible !== false).sort((a, b) => {
    const aOrder = Number(a.order), bOrder = Number(b.order);
    const aHas = a.order !== undefined && a.order !== "" && Number.isFinite(aOrder);
    const bHas = b.order !== undefined && b.order !== "" && Number.isFinite(bOrder);
    if (aHas && bHas && aOrder !== bOrder) return aOrder - bOrder;
    if (aHas !== bHas) return aHas ? -1 : 1;
    return 0;
  });
}

function getOptimizedServiceImage(url) {
  if (!url || typeof url !== "string") return url;
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.endsWith("cloudinary.com") || !parsed.pathname.includes("/upload/")) return url;
    parsed.pathname = parsed.pathname.replace("/upload/", "/upload/f_auto,q_100,e_sharpen:80,dpr_auto/");
    return parsed.toString();
  } catch {
    return url;
  }
}

export default function ServicesDetailed() {
  const [activeService, setActiveService] = useState("");
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState({});
  const serviceNavRef = useRef(null);


  useEffect(() => {
    let active = true;
    fetch("/api/public/site-content", { cache: "no-store" }).then((r) => r.json()).then((data) => {
      if (!active || !data.success) return;
      const saved = mergePublishedServices(data.content?.services || [], data.content?.detailedServices || []);
      setServices(saved);
      if (saved.length) setActiveService(saved[0].id);
    }).catch(() => {}).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const nodes = services.map(({ id }) => document.getElementById(id)).filter(Boolean);
    if (!nodes.length) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      setRevealed(Object.fromEntries(nodes.map((node) => [node.id, true])));
      return;
    }
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setRevealed((current) => ({ ...current, [entry.target.id]: true }));
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    const activeObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveService(visible.target.id);
    }, { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.15, 0.35, 0.6] });
    nodes.forEach((node) => { revealObserver.observe(node); activeObserver.observe(node); });
    return () => { revealObserver.disconnect(); activeObserver.disconnect(); };
  }, [services]);

  useEffect(() => {
    const nav = serviceNavRef.current;
    if (!nav || !activeService) return;
    const activeButton = Array.from(nav.querySelectorAll("[data-service-nav-id]"))
      .find((button) => button.dataset.serviceNavId === activeService);
    if (!activeButton) return;
    const targetLeft = activeButton.offsetLeft - (nav.clientWidth - activeButton.clientWidth) / 2;
    nav.scrollTo({
      left: Math.max(0, Math.min(targetLeft, nav.scrollWidth - nav.clientWidth)),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  }, [activeService]);

  function handleServiceNavWheel(event) {
    const nav = serviceNavRef.current;
    if (!nav || nav.scrollWidth <= nav.clientWidth) return;
    const verticalDelta = Math.abs(event.deltaY) > Math.abs(event.deltaX);
    if (verticalDelta) {
      event.preventDefault();
      nav.scrollLeft += event.deltaY;
    }
  }

  function jumpToService(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  return (
    <main className={styles.page} aria-busy={loading}>
      {loading ? <div className="bq-loading-status" role="status"><span className="bq-loading-spinner" aria-hidden="true"/>Loading diagnostic services…</div> : null}
      <section className={styles.hero}>
        <div className={styles.heroImage} aria-hidden="true" />
        <div className={styles.heroShade} aria-hidden="true" />
        <div className={styles.heroContent}>
          <div className={styles.heroEyebrow}><span /> OUR DIAGNOSTIC EXPERTISE</div>
          <h1>Comprehensive<br /><em>Diagnostic Services</em></h1>
          <h2>Advanced Science. Accurate Insights. Better Health.</h2>
          <p>Explore laboratory testing and preventive healthcare services designed to support informed clinical decisions and a clearer understanding of health.</p>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Services</span></nav>
        </div>
      </section>

      {services.length > 0 && (
        <nav className={styles.serviceNav} aria-label="Service categories">
          <div ref={serviceNavRef} onWheel={handleServiceNavWheel} className={styles.navInner}>
            <span className={styles.navLabel}>EXPLORE SERVICES</span>
            {services.map((service) => <button key={service.id} data-service-nav-id={service.id} type="button" onClick={() => jumpToService(service.id)} className={activeService === service.id ? styles.active : ""} aria-current={activeService === service.id ? "location" : undefined}>{service.name}</button>)}
          </div>
        </nav>
      )}

      <section className={styles.services} aria-label="Diagnostic services">
        <div className={styles.sectionIntro}><span>OUR SERVICES</span><h2>Laboratory expertise, explained.</h2><p>Explore our diagnostic disciplines, common investigations and the role each may play in clinical assessment.</p></div>
        <div className={styles.container}>
          {!loading && services.length === 0 ? <div className={styles.emptyState} role="status"><h3>Service information is being updated.</h3><p>Contact BioQuest Diagnostics for current test availability and service details.</p><Link href="/contact">Contact our team <span aria-hidden="true">→</span></Link></div> : <>
          {services.map((service, index) => (
            <article className={`${styles.serviceCard} ${index % 2 === 0 ? styles.fromLeft : styles.fromRight} ${revealed[service.id] ? styles.revealed : ""}`} id={service.id} key={service.id}>
              <div className={styles.photoWrap}>
                {service.image ? <img src={getOptimizedServiceImage(service.image)} alt={service.alt || `${service.name} laboratory service`} loading={index === 0 ? "eager" : "lazy"} /> : <div className={styles.imagePending}><span> BIOQUEST DIAGNOSTICS </span><strong>{service.name}</strong></div>}
                <span className={styles.photoNumber}>{String(index + 1).padStart(2, "0")} <i>/ {services.length}</i></span>
              </div>
              <div className={styles.content}>
                <div className={styles.cardEyebrow}>BIOQUEST DIAGNOSTICS <span>•</span> SERVICE {String(index + 1).padStart(2, "0")}</div>
                <h2>{service.name}</h2><h3 className={styles.headline}>{service.headline}</h3>
                <p className={styles.lead}>{service.intro}</p><p className={styles.detail}>{service.detail}</p>
                <div className={styles.infoBlock}><h4>What It Helps Detect or Assess</h4><div className={styles.pills}>{(service.areas || []).map((item) => <span key={item}>{item}</span>)}</div></div>
                <div className={styles.infoBlock}><h4>Key Tests</h4><div className={styles.pills}>{(service.tests || []).map((item) => <span key={item}>{item}</span>)}</div></div>
                <div className={styles.infoBlock}><h4>Diagnostic Benefits</h4><ul>{(service.benefits || []).map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul></div>
                
                <Link className={styles.learnLink} href="/contact">Enquire about this service <span aria-hidden="true">→</span></Link>
              </div>
            </article>
          ))}
          <p className={styles.disclaimer}>Test availability and suitability vary. Please confirm specific investigations and preparation requirements directly with BioQuest Diagnostics and your healthcare professional.</p>
          </>}
        </div>
      </section>

      <section className={styles.cta}>
        <div className={styles.ctaInner}>
          <div className={styles.ctaCopy}><span>YOUR HEALTH, OUR PRIORITY</span><h2>Your Health Deserves Precision.</h2><p>Discover comprehensive diagnostic services designed to support informed healthcare decisions and better health management.</p></div>
          <div className={styles.ctaActions}><Link href="/#book" className={styles.primaryButton}>Book a Test <span aria-hidden="true">→</span></Link><Link href="/contact" className={styles.secondaryButton}>Contact Us</Link></div>
        </div>
      </section>
    </main>
  );
}
