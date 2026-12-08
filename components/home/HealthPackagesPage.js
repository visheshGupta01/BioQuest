"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./HealthPackagesPage.module.css";

const DEFAULT_PACKAGES = [
  {
    number: "01",
    name: "Essential Health Checkup",
    description: "A basic preventive health screening designed to assess general health and identify common abnormalities.",
    tests: ["Complete Blood Count (CBC)", "Fasting Blood Sugar", "Lipid Profile", "Urine Routine Examination", "Erythrocyte Sedimentation Rate (ESR)"],
    benefits: "Provides an overview of blood health, blood sugar, cholesterol and urinary health.",
    suitable: "Adults looking for routine preventive health screening.",
    image: "https://images.unsplash.com/photo-1778864874378-c3aa56a744c5?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "Medical professional drawing a blood sample from a patient",
  },
  {
    number: "02",
    name: "Comprehensive Full Body Checkup",
    description: "A comprehensive health assessment covering multiple major organ systems and important health parameters.",
    tests: ["Complete Blood Count (CBC)", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Thyroid Profile", "Lipid Profile", "Fasting Blood Sugar", "HbA1c", "Urine Routine Examination"],
    benefits: "Helps assess liver, kidney, thyroid and metabolic health.",
    suitable: "Adults seeking a broader preventive health assessment.",
    image: "https://images.unsplash.com/photo-1758691461957-474a7686e388?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "Doctor discussing preventive health findings with a patient",
  },
  {
    number: "03",
    name: "Advanced Wellness Checkup",
    description: "An advanced preventive healthcare package designed to evaluate nutritional, metabolic and overall wellness parameters.",
    tests: ["Complete Blood Count (CBC)", "Liver Function Test", "Kidney Function Test", "Thyroid Profile", "Vitamin D", "Vitamin B12", "HbA1c", "Lipid Profile", "Serum Calcium", "Iron Profile"],
    benefits: "Helps identify nutritional deficiencies and assess metabolic and organ health.",
    suitable: "Individuals experiencing fatigue, nutritional concerns or seeking advanced wellness screening.",
    image: "https://images.unsplash.com/photo-1579154341184-22069e4614d2?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "Advanced laboratory testing equipment and sample tubes",
  },
  {
    number: "04",
    name: "Diabetes Care Package",
    description: "A specialised health package designed to assess blood sugar levels and support diabetes monitoring.",
    tests: ["Fasting Blood Sugar", "Postprandial Blood Sugar", "HbA1c", "Lipid Profile", "Kidney Function Test", "Urine Albumin-to-Creatinine Ratio"],
    benefits: "Supports blood glucose monitoring and assessment of diabetes-related kidney and cardiovascular risk factors.",
    suitable: "Individuals with diabetes, prediabetes or relevant risk factors.",
    image: "https://images.unsplash.com/photo-1684156486280-ff59f07fc5bb?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "Blood glucose testing equipment in a clinical setting",
  },
  {
    number: "05",
    name: "Heart Health Checkup",
    description: "A specialised screening package focused on cardiovascular risk factors and metabolic health.",
    tests: ["Total Cholesterol", "HDL Cholesterol", "LDL Cholesterol", "Triglycerides", "Fasting Blood Sugar", "HbA1c", "Kidney Function Test"],
    benefits: "Helps evaluate cholesterol levels and metabolic risk factors associated with cardiovascular disease.",
    suitable: "Individuals with high cholesterol, diabetes or a family history of heart disease.",
    image: "https://images.unsplash.com/photo-1707136241555-6e2fe9d13fd0?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "Stethoscope and heart-shaped medical symbols representing cardiovascular health",
  },
  {
    number: "06",
    name: "Senior Citizen Health Checkup",
    description: "A comprehensive health screening package designed to support the healthcare needs of older adults.",
    tests: ["Complete Blood Count (CBC)", "Liver Function Test", "Kidney Function Test", "Thyroid Profile", "Lipid Profile", "HbA1c", "Vitamin D", "Vitamin B12", "Serum Calcium", "Urine Routine Examination"],
    benefits: "Helps assess nutritional status, metabolic health and major organ functions.",
    suitable: "Senior citizens seeking preventive healthcare and regular health monitoring.",
    image: "https://images.unsplash.com/photo-1758691462858-f1286e5daf40?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "Female doctor consulting an elderly patient in a clinic",
  }
];

const displayText = (value, fallback = "") => typeof value === "string" || typeof value === "number" ? String(value) : fallback;
const displayList = (value) => Array.isArray(value) ? value.filter((entry) => typeof entry === "string" || typeof entry === "number").map(String) : [];

const faqs = [
  { q: "Which health package should I choose?", a: "The right package depends on your age, health history, symptoms and the advice of your healthcare professional. Review the included tests and speak with the BioQuest team if you are unsure which package is appropriate." },
  { q: "Is fasting required before a health checkup?", a: "Some tests, including fasting blood sugar and certain lipid assessments, may require fasting. Requirements can vary by test and individual circumstances. Please confirm preparation instructions with BioQuest when arranging your appointment." },
  { q: "How can I book a health package?", a: "Choose a package and use its Book Package button to prepare a request. You can send the details to the BioQuest team through WhatsApp, or contact the laboratory directly to confirm availability and your appointment." },
  { q: "When will my test reports be available?", a: "Report timelines vary depending on the tests included and laboratory processing requirements. The BioQuest team can provide an estimated report time when your appointment is confirmed." },
  { q: "Is home sample collection available?", a: "Please contact BioQuest to check home sample collection availability for your location, preferred date and selected package." },
  { q: "How often should I get a health checkup?", a: "The appropriate frequency depends on your age, medical history, risk factors and clinician advice. Your healthcare professional can recommend a suitable screening schedule." }
];

function resolvePackageAsset(name) {
  const value = String(name || "").toLowerCase();
  const keyword = value.includes("diabet") ? "diabetes" : value.includes("heart") || value.includes("cardiac") ? "heart" : value.includes("senior") || value.includes("citizen") ? "senior" : value.includes("full body") || value.includes("comprehensive") ? "full body" : value.includes("advanced") || value.includes("wellness") ? "advanced" : value.includes("essential") ? "essential" : "";
  return keyword ? DEFAULT_PACKAGES.find((item) => item.name.toLowerCase().includes(keyword)) || null : null;
}

function BookingModal({ selected, onClose, whatsappNumber }) {
  const [form, setForm] = useState({ name: "", age: "", phone: "", email: "", date: "", time: "", notes: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.age || !form.phone.trim() || !form.date || !form.time) {
      setError("Please complete all required fields.");
      return;
    }
    if (!/^[0-9+()\s-]{8,18}$/.test(form.phone.trim())) {
      setError("Please enter a valid mobile number.");
      return;
    }
    if (!whatsappNumber) { setError("WhatsApp contact is not configured. Please use the Contact page."); return; }
    const message = [
      "Hello BioQuest Pathlabs, I would like to request an appointment.",
      `Package: ${selected.name}`,
      `Patient: ${form.name}`,
      `Age: ${form.age}`,
      `Mobile: ${form.phone}`,
      form.email ? `Email: ${form.email}` : "",
      `Preferred date: ${form.date}`,
      `Preferred time: ${form.time}`,
      form.notes ? `Additional requirements: ${form.notes}` : ""
    ].filter(Boolean).join("\n");
    setError("");
    setWhatsappUrl(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`);
    setSent(true);
  };

  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <button className={styles.modalClose} type="button" onClick={onClose} aria-label="Close booking form">×</button>
        <span className={styles.eyebrow}>BOOK AN APPOINTMENT</span>
        <h2 id="booking-title">Let’s plan your visit.</h2>
        <p className={styles.modalIntro}>Selected package: <strong>{selected.name}</strong></p>
        {sent ? (
          <div className={styles.sentNotice}>
            <span className={styles.successMark}>↗</span>
            <h3>Your request is ready to send</h3>
            <p>Your appointment details are ready. Open WhatsApp and send the prepared message so the BioQuest team can review and confirm your request. This is not a confirmed appointment yet.</p>
            {whatsappUrl && <a className={styles.primaryButton} href={whatsappUrl} target="_blank" rel="noopener noreferrer">Open WhatsApp <span>↗</span></a>}
            <button type="button" className={styles.expandButton} onClick={onClose}>Close this window</button>
          </div>
        ) : (
          <form className={styles.bookingForm} onSubmit={submit}>
            <label>Patient name *<input name="name" value={form.name} onChange={update} required autoComplete="name" /></label>
            <label>Age *<input name="age" type="number" min="1" max="120" value={form.age} onChange={update} required /></label>
            <label>Mobile number *<input name="phone" type="tel" value={form.phone} onChange={update} required autoComplete="tel" /></label>
            <label>Email address <input name="email" type="email" value={form.email} onChange={update} autoComplete="email" /></label>
            <label>Selected package<input value={selected.name} readOnly /></label>
            <label>Preferred appointment date *<input name="date" type="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={update} required /></label>
            <label>Preferred appointment time *<select name="time" value={form.time} onChange={update} required><option value="">Choose a time</option><option>Morning · 7–10 AM</option><option>Midday · 10 AM–2 PM</option><option>Afternoon · 2–5 PM</option><option>Evening · 5–8 PM</option></select></label>
            <label className={styles.fullField}>Additional requirements<textarea name="notes" rows="3" value={form.notes} onChange={update} placeholder="Anything the team should know?" /></label>
            {error && <p className={styles.formError} role="alert">{error}</p>}
            <button className={styles.primaryButton} type="submit">Continue to WhatsApp <span>↗</span></button>
            <p className={styles.formDisclaimer}>Your appointment is confirmed only after the BioQuest team responds.</p>
          </form>
        )}
      </section>
    </div>
  );
}

function PackageCard({ item, index, onBook }) {
  const cardRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.unobserve(node); }
    }, { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const pointerMove = (event) => {
    if (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTilt({ x: (0.5 - py) * 2.5, y: (px - 0.5) * 3 });
  };

  return (
    <article ref={cardRef} className={`${styles.packageCard} ${index % 2 ? styles.reverse : ""} ${visible ? styles.revealed : ""}`} onPointerMove={pointerMove} onPointerLeave={() => setTilt({ x: 0, y: 0 })} style={{ "--tilt-x": `${tilt.x}deg`, "--tilt-y": `${tilt.y}deg` }}>
      <div className={styles.packageImage}>
        <img src={item.image} alt={item.imageAlt} loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} decoding="async" />
        <span className={styles.imageNumber}>BIOQUEST · {item.number}</span>
      </div>
      <div className={styles.packageInfo}>
        <span className={styles.packageEyebrow}>PREVENTIVE HEALTH PACKAGE · {item.number}</span>
        <h2>{item.name}</h2>
        <p className={styles.packageDescription}>{item.description}</p>
        <div className={styles.packageFacts}>
          <div><span className={styles.factIcon}>✓</span><p><strong>Health benefits</strong>{item.benefits}</p></div>
          <div><span className={styles.factIcon}>＋</span><p><strong>Who should consider it</strong>{item.suitable}</p></div>
        </div>
        <div className={styles.testSummary}>
          <span>{item.tests.length} listed tests</span>
          <span className={styles.priceNote}>{item.price ? `Price: ${String(item.price).match(/^(₹|Rs\.?)/i) ? item.price : `₹${item.price}`}` : "Pricing: Contact BioQuest"}</span>
        </div>
        <div className={`${styles.testDetails} ${expanded ? styles.testDetailsOpen : ""}`} aria-hidden={!expanded}>
          <h3>Included tests</h3>
          <ul>{item.tests.map((test) => <li key={test}><span>✓</span>{test}</li>)}</ul>
          {item.duration && <p className={styles.includedServices}><strong>Estimated visit duration:</strong> {item.duration}</p>}
          {item.includedServices.length > 0 && <><h3>Additional inclusions</h3><ul>{item.includedServices.map((service) => <li key={service}><span>✓</span>{service}</li>)}</ul></>}
        </div>
        <div className={styles.packageActions}>
          <button className={styles.primaryButton} type="button" onClick={() => onBook(item)}>Book Package <span>→</span></button>
          <button className={styles.expandButton} type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>{expanded ? "Hide test details" : "View test details"} <span>{expanded ? "−" : "+"}</span></button>
        </div>
      </div>
    </article>
  );
}

export default function HealthPackagesPage() {
  const [packages, setPackages] = useState([]);
  const [contentLoading, setContentLoading] = useState(true);
  const [comparisonTable, setComparisonTable] = useState({ title: "Compare Our Health Packages", description: "Compare the included screening tests before choosing a package.", rows: [] });
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [selected, setSelected] = useState(null);
  const promiseRef = useRef(null);
  const [promiseVisible, setPromiseVisible] = useState(false);
  useEffect(() => {
    let active = true;
    fetch("/api/public/site-content", { cache: "no-store" }).then((r) => r.json()).then((data) => {
      if (active && data.success && data.content?.healthPackageTable && typeof data.content.healthPackageTable === "object") {
        const table = data.content.healthPackageTable;
        setComparisonTable({
          title: displayText(table.title, "Compare Our Health Packages"),
          description: displayText(table.description, "Compare the included screening tests before choosing a package."),
          note: displayText(table.note),
          includedTestsLabel: displayText(table.includedTestsLabel, "Included test"),
          showIncludedTests: table.showIncludedTests !== false,
          showPackageServices: table.showPackageServices !== false,
          serviceLabel: displayText(table.serviceLabel, "Package services"),
          serviceValues: table.serviceValues && typeof table.serviceValues === "object" ? table.serviceValues : {},
          showPackagePrice: table.showPackagePrice !== false,
          showNextStep: table.showNextStep !== false,
          nextStepLabel: displayText(table.nextStepLabel, "Next step"),
          bookButtonText: displayText(table.bookButtonText, "Book"),
          rows: Array.isArray(table.rows) ? table.rows.filter((row) => row && typeof row === "object") : []
        });
      }
      if (active && data.success && data.configured && data.content?.contact) {
        const contactNumber = data.content.contact.whatsapp || data.content.contact.phone;
        if (contactNumber) setWhatsappNumber(String(contactNumber).replace(/\D/g, ""));
      }
      if (active && data.success && data.configured && Array.isArray(data.content?.healthPackages)) {
        const published = data.content.healthPackages.filter((item) => item && typeof item === "object" && item.visible !== false).sort((a, b) => {
          const aOrder = Number(a.order), bOrder = Number(b.order);
          const aHas = a.order !== undefined && a.order !== "" && Number.isFinite(aOrder);
          const bHas = b.order !== undefined && b.order !== "" && Number.isFinite(bOrder);
          return aHas && bHas ? aOrder - bOrder : aHas ? -1 : bHas ? 1 : 0;
        });
        setPackages(published.map((item, index) => {
          const packageAsset = resolvePackageAsset(item.name);
          return {
            number: String(index + 1).padStart(2, "0"),
            name: displayText(item.name, "Health Package"),
            description: displayText(item.description || item.note),
            tests: displayList(item.tests),
            duration: displayText(item.duration),
            includedServices: displayList(item.includedServices),
            benefits: displayText(item.benefits, "Please contact BioQuest for package details."),
            suitable: displayText(item.suitable, "Please contact BioQuest to discuss suitability."),
            price: displayText(item.price),
            image: displayText(item.image, packageAsset?.image || ""),
            imageAlt: displayText(item.imageAlt, packageAsset?.imageAlt || displayText(item.name, "Health package"))
          };
        }));
      }
    }).catch(() => {}).finally(() => { if (active) setContentLoading(false); });
    return () => { active = false; };
  }, []);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: "auto" }); }, []);
  useEffect(() => {
    const node = promiseRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { setPromiseVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setPromiseVisible(true); observer.disconnect(); }
    }, { threshold: 0.16 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const openBooking = (item) => setSelected(item);

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroImage} />
        <div className={styles.heroShade} />
        <div className={styles.heroInner}>
          <div className={styles.breadcrumb}><Link href="/">Home</Link><span>/</span><span>Health Packages</span></div>
          <span className={styles.eyebrow}>PREVENTIVE HEALTHCARE • BIOQUEST</span>
          <h1><span>Better Health Begins</span><br /><em>With Better Insights.</em></h1>
          <p>Discover thoughtfully designed health checkup packages that support early detection, preventive healthcare and long-term wellness for you and your family.</p>
          <div className={styles.tagline}>TEST TODAY <i>•</i> HEALTHIER TOMORROW</div>
          <a className={styles.heroButton} href="#all-packages">Explore Health Packages <span>↓</span></a>
        </div>
        <div className={styles.heroFoot}>CARE THAT STARTS WITH KNOWING</div>
      </section>

      <section className={styles.intro} id="all-packages">
        <span className={styles.eyebrow}>A CLEARER PICTURE OF YOUR HEALTH</span>
        <h2>Choose a clearer path to better health.</h2>
        <p>Explore the available BioQuest screening packages, review the listed tests and speak with our team about the option that best fits your needs.</p>
      </section>

      <section className={styles.packageList} aria-label="Available health checkup packages" aria-busy={contentLoading}>
        {contentLoading ? <div className="bq-loading-grid" role="status" aria-label="Loading health packages">{[0,1,2].map((item) => <div className="bq-loading-card" key={item}><div className="bq-skeleton bq-loading-image"/><div className="bq-skeleton bq-loading-line medium"/><div className="bq-skeleton bq-loading-line long"/><div className="bq-skeleton bq-loading-line long"/><div className="bq-skeleton bq-loading-line short"/></div>)}</div> : packages.length ? packages.map((item, index) => <PackageCard key={item.number} item={item} index={index} onBook={openBooking} />) : <div className={styles.emptyPackages} role="status"><h2>Health packages are being updated.</h2><p>Please contact our team for current package details and availability.</p><Link href="/contact">Contact BioQuest <span>→</span></Link></div>}
      </section>

      {!contentLoading && packages.length > 0 && (
      <section className={styles.compareSection} aria-busy={contentLoading}>
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>AT A GLANCE</span>
          <h2>{comparisonTable.title || "Compare Our Health Packages"}</h2>
          <p>{comparisonTable.description || "Compare the included screening tests before choosing a package."}</p>
        </div>
        <div className={styles.compareWrap}>
          <table className={styles.compareTable}>
            <thead><tr><th>{comparisonTable.includedTestsLabel || "Included test"}</th>{packages.map((item) => <th key={item.number}>{item.name}</th>)}</tr></thead>
            <tbody>
              {comparisonTable.showIncludedTests !== false && [...new Set(packages.flatMap((item) => item.tests))].map((test) => (
                <tr key={test}><th scope="row">{test}</th>{packages.map((item) => <td key={item.number}>{item.tests.includes(test) ? <span className={styles.checkMark} aria-label="Included">✓</span> : <span className={styles.notIncluded}>—</span>}</td>)}</tr>
              ))}
              {(Array.isArray(comparisonTable.rows) ? comparisonTable.rows : []).filter((row) => displayText(row.label).trim()).map((row, rowIndex) => <tr key={"custom-comparison-" + rowIndex}><th scope="row">{displayText(row.label)}</th>{packages.map((item) => <td key={item.number}>{displayText(row.values?.[item.name], "—")}</td>)}</tr>)}
              {comparisonTable.showPackageServices !== false && [...new Set(packages.flatMap((item) => item.includedServices || []))].map((service) => <tr className={styles.compareServiceRow} key={"service-" + service}><th scope="row">{service}</th>{packages.map((item) => <td key={item.number}>{(item.includedServices || []).includes(service) ? <span className={styles.checkMark} aria-label="Included">✓</span> : <span className={styles.notIncluded}>—</span>}</td>)}</tr>)}
              {comparisonTable.showPackagePrice !== false && <tr className={styles.comparePriceRow}><th scope="row">Package price</th>{packages.map((item) => <td key={item.number}>{item.price ? (String(item.price).match(/^(₹|Rs\\.?)/i) ? item.price : "₹" + item.price) : "Contact for pricing"}</td>)}</tr>}
              {comparisonTable.showNextStep !== false && <tr><th scope="row">{comparisonTable.nextStepLabel || "Next step"}</th>{packages.map((item) => <td key={item.number}><button type="button" className={styles.tableBook} onClick={() => openBooking(item)}>{comparisonTable.bookButtonText || "Book"}</button></td>)}</tr>}
            </tbody>
          </table>
        </div>
      </section>
      )}

      <section className={styles.faqSection}>
        <div className={styles.faqIntro}><span className={styles.eyebrow}>GOOD TO KNOW</span><h2>Frequently Asked Questions</h2><p>Helpful information before arranging your health checkup.</p></div>
        <div className={styles.faqList}>
          {faqs.map((faq, index) => <div className={`${styles.faqItem} ${openFaq === index ? styles.faqOpen : ""}`} key={faq.q}>
            <button type="button" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}><span>{faq.q}</span><i>{openFaq === index ? "−" : "+"}</i></button>
            <div className={styles.faqAnswer}><p>{faq.a}</p></div>
          </div>)}
        </div>
      </section>

      <section ref={promiseRef} className={`${styles.healthPromise} ${promiseVisible ? styles.promiseVisible : ""}`}>
        <div className={styles.promiseCopy}>
          <span className={styles.eyebrow}>PREVENTION STARTS WITH A CONVERSATION</span>
          <h2>Invest in Your Health Today.</h2>
          <p>Taking a proactive approach to your health starts with understanding your body. Explore preventive health checkups designed to support informed healthcare decisions at every stage of life.</p>
          <ul>
            <li><span>✓</span>Comprehensive Health Screening</li>
            <li><span>✓</span>Quality-Focused Laboratory Testing</li>
            <li><span>✓</span>Patient-Centred Healthcare</li>
            <li><span>✓</span>Convenient Booking Assistance</li>
          </ul>
        </div>
        <div className={styles.promiseImage}>
          <img src="https://images.unsplash.com/photo-1758691462878-6edc3d3da1be?auto=format&fit=crop&w=1400&q=85" alt="Doctor consulting a patient in a modern medical office" loading="lazy" decoding="async" />
          <span>CARE THAT STARTS WITH KNOWING</span>
        </div>
      </section>

      <section className={styles.cta}>
        <div className={styles.ctaPattern} />
        <span className={styles.eyebrow}>BIOQUEST PATHLABS</span>
        <h2>Your Health. Your Future. Our Priority.</h2>
        <p>Choose a health checkup package suited to your healthcare needs and take the next step towards better wellness.</p>
        <div className={styles.ctaActions}>{packages.length > 0 ? <button type="button" className={styles.ctaPrimary} onClick={() => openBooking(packages[0])}>Book Your Health Package <span>→</span></button> : <Link href="/contact" className={styles.ctaPrimary}>Book Your Health Package <span>→</span></Link>}<Link href="/contact" className={styles.ctaSecondary}>Contact Us</Link></div>
      </section>
      {selected && <BookingModal selected={selected} onClose={() => setSelected(null)} whatsappNumber={whatsappNumber} />}
    </div>
  );
}
