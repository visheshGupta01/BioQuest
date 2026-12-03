const services = [
  {
    id: "pathology",
    name: "Pathology",
    description: "Examination of blood, urine and other body samples to diagnose diseases and monitor overall health.",
    image: "/images/services/pathology.webp",
    className: "service-bento-card pathology-card",
    alt: "Pathology diagnostic laboratory with sample analysis equipment"
  },
  {
    id: "histopathology",
    name: "Histopathology",
    description: "Microscopic examination of tissue samples to identify diseases, tumours and cancer.",
    image: "/images/services/histopathology.webp",
    className: "service-bento-card histopathology-card",
    alt: "Histopathology tissue slides prepared for microscopic examination"
  },
  {
    id: "molecular-biology",
    name: "Molecular Biology",
    description: "Advanced DNA and RNA-based testing to detect infections, genetic disorders and molecular abnormalities.",
    image: "/images/services/molecular-biology.webp",
    className: "service-bento-card molecular-card",
    alt: "Molecular biology PCR testing equipment"
  }
];

export default function ServicesBento() {
  return (
    <>
      <section className="services-bento-section" id="services">
        <div className="container">
          <div className="services-bento-heading">
            <div>
              <div className="eyebrow">What we do</div>
              <h2>Our Services</h2>
            </div>
            <a className="services-more-link" href="#all-services">
              More Services Info <span aria-hidden="true">→</span>
            </a>
          </div>
          <div className="services-bento-grid">
            {services.map((service) => (
              <a
                key={service.id}
                href={`#${service.id}-details`}
                className={service.className}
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
      <section className="services-detail-section" id="all-services">
        <div className="container">
          <div className="eyebrow">Explore our capabilities</div>
          <h2>Diagnostic services, explained.</h2>
          <div className="services-detail-grid">
            {services.map((service) => (
              <article className="services-detail" id={`${service.id}-details`} key={service.id}>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                <a href="#book">Enquire about this service <span aria-hidden="true">→</span></a>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
