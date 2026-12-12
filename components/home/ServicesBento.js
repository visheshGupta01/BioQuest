"use client";

import { useEffect, useRef, useState } from "react";

export default function ServicesBento({ initialServices = [] }) {
  const gridRef = useRef(null);
  const services = initialServices
    .filter((service) => service && service.visible !== false && service.name)
    .map((service, index) => ({ ...service, _position: index }))
    .sort((a, b) => {
      const aOrder = Number(a.order);
      const bOrder = Number(b.order);
      const aHasOrder = Number.isFinite(aOrder) && a.order !== undefined && a.order !== null && a.order !== "";
      const bHasOrder = Number.isFinite(bOrder) && b.order !== undefined && b.order !== null && b.order !== "";
      if (aHasOrder && bHasOrder && aOrder !== bOrder) return aOrder - bOrder;
      if (aHasOrder !== bHasOrder) return aHasOrder ? -1 : 1;
      return a._position - b._position;
    })
    .slice(0, 3);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/public/site-content", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (!active || !data.success) return;
        const publishedServices = Array.isArray(data.content?.services)
          ? data.content.services
              .filter((service) => service && service.visible !== false && service.name)
              .map((service, index) => ({ ...service, _position: index }))
              .sort((a, b) => {
                const aOrder = Number(a.order);
                const bOrder = Number(b.order);
                const aHasOrder = Number.isFinite(aOrder) && a.order !== undefined && a.order !== null && a.order !== "";
                const bHasOrder = Number.isFinite(bOrder) && b.order !== undefined && b.order !== null && b.order !== "";
                if (aHasOrder && bHasOrder && aOrder !== bOrder) return aOrder - bOrder;
                if (aHasOrder !== bHasOrder) return aHasOrder ? -1 : 1;
                return a._position - b._position;
              })
              .slice(0, 3)
          : [];
        setServices(publishedServices);
      })
      .catch(() => {
        if (active) setServices([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const target = gridRef.current;
    if (!target || hasEntered || services.length === 0) return;

    const reveal = () => setHasEntered(true);
    const rect = target.getBoundingClientRect();
    // If the grid is already on screen (including direct navigation/refresh),
    // don't wait for an observer callback that may never cross a high threshold.
    if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
      reveal();
      return;
    }

    if (!("IntersectionObserver" in window)) {
      reveal();
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        reveal();
        observer.disconnect();
      }
    }, { threshold: 0, rootMargin: "0px 0px 8% 0px" });

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasEntered, services.length]);

  if (services.length === 0) return null;

  return (
    <section
      className={`services-bento-section${hasEntered ? " is-visible" : ""}`}
      id="services"
    >
      <div className="container">
        <div className="services-bento-heading">
          <div className="services-bento-title">
            <div className="eyebrow">What we do</div>
            <h2>Our Services</h2>
          </div>
          <a className="services-more-link" href="/services">
            More Services Info <span aria-hidden="true">→</span>
          </a>
        </div>
        <div ref={gridRef} className="services-bento-grid">
          {services.map((service, index) => {
            const position = index === 0 ? "left" : index === 1 ? "top" : "bottom";
            return (
              <div
                key={service.id || `${service.name}-${index}`}
                className={`service-bento-entrance service-bento-entrance--${position}`}
                style={{ "--bento-delay": `${[150, 350, 550][index]}ms` }}
              >
                <a
                  href={service.id ? `/services#${service.id}` : "/services"}
                  className="service-bento-card"
                  style={{ "--service-image": service.image ? `url("${service.image}")` : "none" }}
                  aria-label={`Read about ${service.name}`}
                >
                  <span className="service-card-shade" aria-hidden="true" />
                  <span className="service-card-content">
                    <strong>{service.name}</strong>
                    {(service.shortDescription || service.description) ? <span>{service.description}</span> : null}
                  </span>
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
