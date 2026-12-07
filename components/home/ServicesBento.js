"use client";

import { useEffect, useRef, useState } from "react";

const services = [
  {
    id: "pathology",
    name: "Pathology",
    description: "Examination of blood, urine and other body samples to diagnose diseases and monitor overall health.",
    image: "/images/services/path.jpeg",
    className: "service-bento-card pathology-card",
    alt: "Pathology diagnostic laboratory with sample analysis equipment"
  },
  {
    id: "histopathology",
    name: "Histopathology",
    description: "Microscopic examination of tissue samples to identify diseases, tumours and cancer.",
    image: "/images/services/histo.jpeg",
    className: "service-bento-card histopathology-card",
    alt: "Histopathology tissue slides prepared for microscopic examination"
  },
  {
    id: "molecular-biology",
    name: "Molecular Biology",
    description: "Advanced DNA and RNA-based testing to detect infections, genetic disorders and molecular abnormalities.",
    image: "/images/services/mole.jpeg",
    className: "service-bento-card molecular-card",
    alt: "Molecular biology PCR testing equipment"
  }
];

export default function ServicesBento() {
  // null means CMS is not configured/available; use the built-in homepage cards in that case.
  // An empty array means CMS is configured and intentionally has no featured services.
  const [managedServices, setManagedServices] = useState(null);
  const sectionRef = useRef(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || hasEntered) return;
    if (typeof IntersectionObserver === "undefined") {
      setHasEntered(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setHasEntered(true);
        observer.disconnect();
      }
    }, { threshold: 0.16, rootMargin: "0px 0px -6% 0px" });
    observer.observe(section);
    return () => observer.disconnect();
  }, [hasEntered]);
  useEffect(() => {
    let active = true;
    fetch("/api/public/site-content", { cache: "no-store" }).then((r) => r.json()).then((data) => {
      if (!active || !data.success) return;
      if (!data.configured) {
        setManagedServices(null);
        return;
      }
      if (Array.isArray(data.content?.services)) {
        const published = data.content.services.filter((item) => item.visible !== false && (item.featured === true || item.featured === undefined));
        setManagedServices(published.map((item, index) => ({
          id: item.id || `service-${index}`,
          name: item.name || "Service",
          description: item.description || "",
          image: item.image || "",
          className: index === 0 ? "service-bento-card pathology-card" : index === 1 ? "service-bento-card histopathology-card" : "service-bento-card molecular-card"
        })));
      }
    }).catch(() => {
      // Keep the built-in cards visible if the public CMS endpoint is temporarily unavailable.
      if (active) setManagedServices(null);
    });
    return () => { active = false; };
  }, []);
  const visibleServices = managedServices === null ? services : managedServices;

  // Do not render an empty homepage section when no services are featured/published.
  if (visibleServices.length === 0) return null;

  return (
    <>
      <section ref={sectionRef} className={`services-bento-section${hasEntered ? " is-visible" : ""}`} id="services">
        <div className="container">
          <div className="services-bento-heading">
            <div>
              <div className="eyebrow">What we do</div>
              <h2>Our Services</h2>
            </div>
            <a className="services-more-link" href="/services">
              More Services Info <span aria-hidden="true">→</span>
            </a>
          </div>
          <div className="services-bento-grid">
            {visibleServices.map((service, index) => (
              <a
                key={service.id}
                href={`#${service.id}-details`}
                className={`${service.className} service-bento-card--${index === 0 ? "left" : index === 1 ? "top" : "bottom"}`}
                style={{ "--service-image": `url("${service.image}")` }}
                aria-label={`Read about ${service.name}`}
              >
                <span className="service-card-shade" aria-hidden="true" />
                <span className="service-card-content">
                  <strong>{service.name}</strong>
                  <span>{service.description}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
