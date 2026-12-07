"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./Footer.module.css";


function Icon({ name, size = 18 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  const paths = {
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    phone: (
      <>
        <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 1.7L7.7 9.5a16 16 0 0 0 6.8 6.8l1.3-1.3a2 2 0 0 1 1.7-.6l2.8.5a2 2 0 0 1 1.7 2Z" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    arrow: (
      <>
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </>
    ),
    whatsapp: (
      <>
        <path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.6A8.5 8.5 0 1 1 20.5 11.5Z" />
        <path d="M8.5 8.2c.4 2.8 2.5 4.9 5.3 5.3l1.1-1.1 2 .8c-.2 1.3-1.2 2.1-2.5 2.1-3.6-.3-6.8-3.5-7.1-7.1 0-1.3.8-2.3 2.1-2.5l.8 2-1.7.5Z" />
      </>
    ),
  };
  return <svg {...common}>{paths[name]}</svg>;
}
const groups = [
  {
    title: "Quick Links",
    links: [
      ["Home", "/#home"],
      ["About Us", "/about"],
      ["Our Services", "/services"],
      ["Health Packages", "/health-packages"],
      ["Patient Reviews", "/#patient-reviews"],
      ["Contact Us", "/contact"],
    ],
  },
  {
    title: "Our Services",
    links: [
      ["Pathology", "/services"],
      ["Microbiology", "/services"],
      ["Histopathology", "/services"],
      ["Molecular Biology", "/services"],
      ["Health Checkup Packages", "/health-packages"],
      ["Home Sample Collection", "/#collection"],
    ],
  },
];
function formatOpeningHours(contact) {
  if (!contact) return "";
  const format = (hours) =>
    !hours
      ? ""
      : hours.closed
        ? "Closed"
        : hours.open && hours.close
          ? `${hours.open}–${hours.close}`
          : "";
  const weekdays = format(contact.weeklyHours);
  const sunday = format(contact.sundayHours);
  if (weekdays || sunday)
    return [
      weekdays ? `Monday–Saturday: ${weekdays}` : "",
      sunday ? `Sunday: ${sunday}` : "",
    ]
      .filter(Boolean)
      .join(" · ");
  return (contact.openingHours || [])
    .filter((item) => item.day && (item.closed || item.open || item.close))
    .map(
      (item) =>
        `${item.day}: ${item.closed ? "Closed" : item.open && item.close ? `${item.open}–${item.close}` : "Please call to confirm"}`,
    )
    .join(" · ");
}

const policy = (email, subject) => email ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : "/contact";

export default function Footer() {
  const [siteContact, setSiteContact] = useState(null);
  useEffect(() => {
    let active = true;
    fetch("/api/public/site-content", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (active && data.success && data.content?.contact)
          setSiteContact(data.content.contact);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
<<<<<<< HEAD
  const contactPhone = siteContact?.phone || phone;
  const contactEmail = siteContact?.email || email;
  const contactAddress = siteContact?.address || address;
  const contactWhatsapp = (siteContact?.whatsapp || contactPhone).replace(
    /\D/g,
    "",
  );
  const contactMap =
    siteContact?.mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=Dev+Damodar+Building%2C+First+Floor%2C+Bariatu+Road%2C+Behind+C+N+Honda+Showroom%2C+Bariatu%2C+Ranchi%2C+Jharkhand+834009";
=======
  const contactPhone = siteContact?.phone || "";
  const contactEmail = siteContact?.email || "";
  const contactAddress = siteContact?.address || "";
  const contactWhatsapp = String(siteContact?.whatsapp || contactPhone).replace(/\D/g, "");
  const contactMap = siteContact?.mapUrl || (contactAddress ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contactAddress)}` : "");
>>>>>>> 82551f3c280668f2f3363cf195ef63ce3af11040
  const openingHours = formatOpeningHours(siteContact);
  const hoursText =
    openingHours ||
    siteContact?.hoursNote ||
    "Call us to confirm current opening hours and home collection availability.";
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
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
      { threshold: 0.08 },
    );
    observer.observe(node);
<<<<<<< HEAD
    return () => observer.disconnect();
  }, []);
  return (
    <footer
      ref={ref}
      id="site-footer"
      className={`${styles.footer} ${visible ? styles.visible : ""}`}
    >
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brandLine}>
            <strong>BIO-QUEST PATH LABS</strong>
            <span>
              Test Today <i>•</i> Healthier Tomorrow
            </span>
=======
    return ()=>observer.disconnect();
  },[]);
  return <footer ref={ref} id="site-footer" className={`${styles.footer} ${visible?styles.visible:""}`}>
    <div className={styles.inner}>
      <div className={styles.top}>
        <div className={styles.brandLine}><strong>BIO-QUEST PATH LABS</strong><span>Test Today <i>•</i> Healthier Tomorrow</span></div>

      </div>
      <div className={styles.divider}/>
      <div className={styles.columns}>
        <section className={styles.brandColumn} id="footer-contact">
          <a href="/#home" className={styles.logoLink}><img src="/logo.png" alt="Bio-Quest Path Labs"/></a>
          <p className={styles.description}>Bio-Quest Path Labs is committed to delivering accurate, reliable and advanced diagnostic services to support better healthcare and healthier lives.</p>
          {contactWhatsapp && <a className={styles.whatsapp} href={`https://wa.me/${contactWhatsapp}`} target="_blank" rel="noreferrer"><Icon name="whatsapp"/> Chat on WhatsApp</a>}
        </section>
        {groups.map(group=><nav className={styles.linkColumn} aria-label={group.title} key={group.title}><h3>{group.title}</h3><ul>{group.links.map(([label,href])=><li key={label}><a href={href}>{label}</a></li>)}</ul></nav>)}
        <nav className={styles.linkColumn} aria-label="Help and support"><h3>Help &amp; Support</h3><ul>
          <li><a href={policy(contactEmail, "Privacy Policy request")}>Privacy Policy</a></li>
          <li><a href={policy(contactEmail, "Terms and Conditions request")}>Terms &amp; Conditions</a></li>
          <li><a href={policy(contactEmail, "Refund and Cancellation Policy request")}>Refund &amp; Cancellation Policy</a></li>
          <li><a href={policy(contactEmail, "Frequently Asked Questions")}>Frequently Asked Questions</a></li>
          <li><a href="/contact">Contact Us</a></li>
        </ul></nav>
      </div>
      <section className={styles.footerContactSection} aria-labelledby="footer-contact-heading">
        <div className={styles.footerContactHeading}>
          <div>
            <span className={styles.footerEyebrow}>WE'RE HERE TO HELP</span>
            <h2 id="footer-contact-heading">Let’s make your next step easier.</h2>
>>>>>>> 82551f3c280668f2f3363cf195ef63ce3af11040
          </div>
        </div>
<<<<<<< HEAD
        <div className={styles.divider} />
        <div className={styles.columns}>
          <section className={styles.brandColumn} id="footer-contact">
            <a href="/#home" className={styles.logoLink}>
              <img src="/logo-transparent.png" alt="Bio-Quest Path Labs" />
            </a>
            <p className={styles.description}>
              Bio-Quest Path Labs is committed to delivering accurate, reliable
              and advanced diagnostic services to support better healthcare and
              healthier lives.
            </p>
            <a
              className={styles.whatsapp}
              href={`https://wa.me/${contactWhatsapp}`}
              target="_blank"
              rel="noreferrer"
            >
              <Icon name="whatsapp" /> Chat on WhatsApp
            </a>
          </section>
          {groups.map((group) => (
            <nav
              className={styles.linkColumn}
              aria-label={group.title}
              key={group.title}
            >
              <h3>{group.title}</h3>
              <ul>
                {group.links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href}>{label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <nav className={styles.linkColumn} aria-label="Help and support">
            <h3>Help &amp; Support</h3>
            <ul>
              <li>
                <a href={policy("Privacy Policy request")}>Privacy Policy</a>
              </li>
              <li>
                <a href={policy("Terms and Conditions request")}>
                  Terms &amp; Conditions
                </a>
              </li>
              <li>
                <a href={policy("Refund and Cancellation Policy request")}>
                  Refund &amp; Cancellation Policy
                </a>
              </li>
              <li>
                <a href={policy("Frequently Asked Questions")}>
                  Frequently Asked Questions
                </a>
              </li>
              <li>
                <a href="/contact">Contact Us</a>
              </li>
            </ul>
          </nav>
        </div>
        <section
          className={styles.footerContactSection}
          aria-labelledby="footer-contact-heading"
        >
          <div className={styles.footerContactHeading}>
            <div>
              <span className={styles.footerEyebrow}>WE'RE HERE TO HELP</span>
              <h2 id="footer-contact-heading">
                Let’s make your next step easier.
              </h2>
            </div>
            <p>
              Reach out to our team for appointment enquiries, diagnostic
              information and home sample collection availability.
            </p>
          </div>
          <div className={styles.footerContactGrid}>
            <div className={styles.footerContactCard}>
              <h3>Contact BioQuest</h3>
              <ul className={styles.footerDetails}>
                <li>
                  <Icon name="pin" size={17} />
                  <span>{contactAddress}</span>
                </li>
                <li>
                  <Icon name="phone" size={17} />
                  <a href={`tel:${contactPhone}`}>{contactPhone}</a>
                </li>
                <li>
                  <Icon name="mail" size={17} />
                  <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
                </li>
                <li>
                  <span className={styles.hoursMark}>◷</span>
                  <span>{hoursText}</span>
                </li>
              </ul>
              <a
                className={styles.emailTeamButton}
                href={`mailto:${contactEmail}?subject=${encodeURIComponent("Enquiry for BioQuest Diagnostics")}`}
              >
                Email our team <span aria-hidden="true">→</span>
              </a>
            </div>
            <div className={styles.footerContactCard}>
              <h3>Find a centre</h3>
              <p className={styles.mapDescription}>
                Bariatu, Ranchi, Jharkhand
              </p>
              <a
                className={styles.mapPreview}
                href={contactMap}
                target="_blank"
                rel="noreferrer"
                aria-label="Open BioQuest location search in Google Maps"
              >
                <span className={styles.mapPin}>
                  <Icon name="pin" size={25} />
                </span>
                <strong>View location on Google Maps</strong>
                <span className={styles.mapAction}>Get directions ↗</span>
              </a>
              <p className={styles.locationNote}>
                Please call ahead to confirm the exact visitor location before
                travelling.
              </p>
            </div>
          </div>
        </section>
        <div className={styles.bottom}>
          <p>© 2026 Bio-Quest Path Labs. All Rights Reserved.</p>
          <div className={styles.bottomActions}>
            <a className={styles.contactButton} href="/contact">
              <Icon name="phone" size={16} /> Contact Us
            </a>
            <button
              className={styles.topButton}
              type="button"
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)",
                  ).matches
                    ? "auto"
                    : "smooth",
                })
              }
              aria-label="Back to top"
            >
              <Icon name="arrow" size={17} />
            </button>
=======
        <div className={styles.footerContactGrid}>
          <div className={styles.footerContactCard}>
            <h3>Contact BioQuest</h3>
            <ul className={styles.footerDetails}>
              {contactAddress && <li><Icon name="pin" size={17}/><span>{contactAddress}</span></li>}
              {contactPhone && <li><Icon name="phone" size={17}/><a href={`tel:${contactPhone}`}>{contactPhone}</a></li>}
              {contactEmail && <li><Icon name="mail" size={17}/><a href={`mailto:${contactEmail}`}>{contactEmail}</a></li>}
              <li><span className={styles.hoursMark}>◷</span><span>{hoursText}</span></li>
            </ul>
            {contactEmail && <a className={styles.emailTeamButton} href={`mailto:${contactEmail}?subject=${encodeURIComponent("Enquiry for BioQuest Diagnostics")}`}>Email our team <span aria-hidden="true">→</span></a>}
          </div>
          <div className={styles.footerContactCard}>
            <h3>Find a centre</h3>
            {contactAddress && <p className={styles.mapDescription}>{contactAddress}</p>}
            {contactMap && <a className={styles.mapPreview} href={contactMap} target="_blank" rel="noreferrer" aria-label="Open BioQuest location in Google Maps">
              <span className={styles.mapPin}><Icon name="pin" size={25}/></span>
              <strong>View location on Google Maps</strong>
              <span className={styles.mapAction}>Get directions ↗</span>
            </a>}
            {contactAddress && <p className={styles.locationNote}>Please confirm the exact visitor location before travelling.</p>}
>>>>>>> 82551f3c280668f2f3363cf195ef63ce3af11040
          </div>
        </div>
      </div>
    </footer>
  );
}
