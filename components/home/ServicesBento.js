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
  const visibleServices = services;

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
