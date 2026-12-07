"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./ContactPage.module.css";

function formatOpeningHours(contact) {
  if (!contact) return "";
  const format = (hours) => !hours ? "" : hours.closed ? "Closed" : hours.open && hours.close ? `${hours.open}–${hours.close}` : "";
  const weekdays = format(contact.weeklyHours);
  const sunday = format(contact.sundayHours);
  if (weekdays || sunday) return [weekdays ? `Monday–Saturday: ${weekdays}` : "", sunday ? `Sunday: ${sunday}` : ""].filter(Boolean).join(" · ");
  return (contact.openingHours || []).filter((item) => item.day && (item.closed || item.open || item.close)).map((item) => `${item.day}: ${item.closed ? "Closed" : item.open && item.close ? `${item.open}–${item.close}` : "Please call to confirm"}`).join(" · ");
}

const DEFAULT_PHONE = "+917250261090";
const DEFAULT_EMAIL = "bioquestdiagnosticscenter@gmail.com";
const DEFAULT_ADDRESS = "Dev Damodar Building, First Floor, Bariatu Road, Behind C N Honda Showroom, Bariatu, Ranchi, Jharkhand 834009";
const DEFAULT_MAP_QUERY = "Apple Diagnostics Centre, Dev Damodar Building, First Floor, Bariatu Road, Behind C N Honda Showroom, Ranchi, Jharkhand 834009";
const DEFAULT_MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DEFAULT_MAP_QUERY)}`;
const DEFAULT_WA_URL = `https://wa.me/917250261090?text=${encodeURIComponent("Hello BioQuest Diagnostics, I would like to enquire about your diagnostic services.")}`;
const photos = [
  ["Laboratory exterior", "photo-1629909613654-28e377c37b09"],
  ["Reception and welcome", "photo-1576091160399-112ba8d25d1d"],
  ["Patient waiting space", "photo-1519494026892-80bbd2d6fd0d"],
  ["Sample collection", "photo-1584982751601-97dcc096659c"],
  ["Diagnostic equipment", "photo-1581093458791-9d42e3c6f4b7"],
  ["Laboratory interiors", "photo-1579684385127-1ef15d508118"],
].map(([title, id]) => ({ title, image: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80` }));
const faqs = [
  ["How can I book a laboratory test?", "Call BioQuest Diagnostics or send an enquiry through WhatsApp. Our team can guide you on test availability, preparation and the next steps."],
  ["How can I contact the laboratory?", "You can call +91 72502 61090, email bioquestdiagnosticscenter@gmail.com or use the WhatsApp contact on this page."],
  ["Where is BioQuest Diagnostics located?", "The location supplied for this page is near the CN Honda Showroom in Bariyatu, Ranchi, Jharkhand. Please use Get Directions and confirm the exact pin with the laboratory before travelling."],
  ["How can I receive my test reports?", "Please contact the laboratory team for the current report delivery process and any identity or booking details required to access your report."],
  ["Is home sample collection available?", "Please contact the team to confirm whether home sample collection is available for your area and preferred time."],
  ["Do I need an appointment?", "Appointment requirements can vary by test. We recommend calling ahead to confirm availability and any preparation instructions."],
  ["What are the laboratory's opening hours?", "Opening hours have not yet been confirmed for this page. Please call the laboratory before visiting to check today's schedule."],
];

function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } }, { threshold: 0.1 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`${styles.reveal} ${visible ? styles.visible : ""} ${className}`}>{children}</div>;
}

function ContactForm() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", type: "General Enquiry", message: "", website: "" });
  const [status, setStatus] = useState({ kind: "idle", text: "" });
  const [busy, setBusy] = useState(false);
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  async function submit(event) {
    event.preventDefault();
    setBusy(true); setStatus({ kind: "idle", text: "" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          email: form.email,
          type: form.type,
          message: form.message,
          website: form.website,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || "We could not submit your enquiry. Please try calling us.");
      setStatus({ kind: "success", text: data.message || "Thank you. Your enquiry has been received." });
      setForm({ name: "", phone: "", email: "", type: "General Enquiry", message: "", website: "" });
    } catch (error) {
      setStatus({ kind: "error", text: error.message || "Something went wrong. Please try again or contact us by phone." });
    } finally { setBusy(false); }
  }
  return <form className={styles.form} onSubmit={submit}>
    <div className={styles.formGrid}>
      <label className={styles.field}><span>Full Name *</span><input name="name" value={form.name} onChange={change} placeholder="Your full name" autoComplete="name" required minLength={2} maxLength={90} /></label>
      <label className={styles.field}><span>Mobile Number *</span><input name="phone" value={form.phone} onChange={change} placeholder="+91 00000 00000" autoComplete="tel" inputMode="tel" required minLength={8} maxLength={20} /></label>
      <label className={styles.field}><span>Email Address</span><input name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" autoComplete="email" maxLength={160} /></label>
      <label className={styles.field}><span>Enquiry Type *</span><select name="type" value={form.type} onChange={change} required><option>General Enquiry</option><option>Book a Laboratory Test</option><option>Health Package Enquiry</option><option>Appointment Booking</option><option>Home Sample Collection Enquiry</option><option>Test Report Enquiry</option><option>Other</option></select></label>
      <label className={`${styles.field} ${styles.fullField}`}><span>Your Message *</span><textarea name="message" value={form.message} onChange={change} placeholder="Tell us how we can help..." rows={4} required minLength={10} maxLength={2000} /></label>
      <label className={styles.honeypot} aria-hidden="true">Leave this field empty<input name="website" value={form.website} onChange={change} tabIndex={-1} autoComplete="off" /></label>
    </div>
    <div className={styles.formBottom}><small>By sending this enquiry, you agree that BioQuest may use these details to respond to your request. Please do not include sensitive medical information.</small><button type="submit" disabled={busy}>{busy ? "Sending…" : "Send Message"} <span>→</span></button></div>
    {status.text && <p className={status.kind === "success" ? styles.success : styles.error} role="status" aria-live="polite">{status.text}</p>}
  </form>;
}

export default function ContactPage() {
  const [siteContact, setSiteContact] = useState(null);
  useEffect(() => {
    let active = true;
    fetch("/api/public/site-content", { cache: "no-store" }).then((r) => r.json()).then((data) => {
      if (active && data.success && data.content?.contact) setSiteContact(data.content.contact);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const phone = siteContact?.phone || DEFAULT_PHONE;
  const email = siteContact?.email || DEFAULT_EMAIL;
  const address = siteContact?.address || DEFAULT_ADDRESS;
  const mapQuery = address;
  const mapUrl = siteContact?.mapUrl || DEFAULT_MAP_URL;
  const whatsappNumber = (siteContact?.whatsapp || phone).replace(/\D/g, "");
  const waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hello BioQuest Diagnostics, I would like to enquire about your diagnostic services.")}`;
  const openingHours = formatOpeningHours(siteContact);
  const hoursNote = siteContact?.hoursNote || "Please call to confirm current opening hours.";
  const contactFaqs = faqs.map(([question, answer]) => question.toLowerCase().includes("opening hours") ? [question, openingHours || hoursNote] : [question, answer]);
  const [openFaq, setOpenFaq] = useState(0);
  const [paused, setPaused] = useState(false);
  const galleryRef = useRef(null);
  function moveGallery(direction) {
    setPaused(true);
    if (galleryRef.current) galleryRef.current.scrollBy({ left: direction * Math.max(260, galleryRef.current.clientWidth * 0.65), behavior: "smooth" });
  }
  return <main className={styles.page}>
    <section className={styles.hero}>
      <div className={styles.heroPhoto} /><div className={styles.heroOverlay} /><span className={styles.heroPhotoNote}>Illustrative stock photography</span>
      <div className={styles.wrap}><span className={styles.eyebrow}>CONTACT BIOQUEST DIAGNOSTICS</span><h1>We're Here <em>to Help You.</em></h1><p>Connect with BioQuest Diagnostics for laboratory tests, health packages, appointments and general enquiries.</p><div className={styles.heroActions}><a href={`tel:${phone}`} className={styles.goldButton}>Call Our Team <span>↗</span></a><a href={waUrl} target="_blank" rel="noreferrer" className={styles.glassButton}>Chat on WhatsApp</a></div></div>
    </section>

    <section className={styles.section}>
      <div className={styles.wrap}>
        <Reveal className={styles.sectionHead}><span className={styles.eyebrow}>GET IN TOUCH</span><h2>We’re just a <em>message away.</em></h2><p>Choose the easiest way to connect with our team. We’ll help direct your enquiry to the right place.</p></Reveal>
        <div className={styles.contactGrid}>
          <article className={styles.contactCard}><span className={styles.contactIcon}>☎</span><span className={styles.cardKicker}>SPEAK WITH US</span><h3>Call Us</h3><p>+91 72502 61090</p><a href={`tel:${phone}`} className={styles.cardLink}>Call Now <span>→</span></a></article>
          <article className={styles.contactCard}><span className={styles.contactIcon}>✉</span><span className={styles.cardKicker}>WRITE TO US</span><h3>Email Us</h3><p>bioquestdiagnosticscenter@gmail.com</p><a href={`mailto:${email}`} className={styles.cardLink}>Send Email <span>→</span></a></article>
          <article className={styles.contactCard}><span className={styles.contactIcon}>⌖</span><span className={styles.cardKicker}>COME VISIT</span><h3>Visit Our Laboratory</h3><p>{address}</p><a href={mapUrl} target="_blank" rel="noreferrer" className={styles.cardLink}>Get Directions <span>→</span></a></article>
          <article className={styles.contactCard}><span className={styles.contactIcon}>◉</span><span className={styles.cardKicker}>QUICK CONVERSATION</span><h3>Connect on WhatsApp</h3><p>Enquire about appointments, health packages and diagnostic services.</p><a href={waUrl} target="_blank" rel="noreferrer" className={styles.cardLink}>Chat on WhatsApp <span>→</span></a></article>
        </div>
      </div>
    </section>
    <section className={styles.section}>
      <div className={styles.wrap}>
        <Reveal className={styles.sectionHead}><span className={styles.eyebrow}>FIND OUR LOCATION</span><h2>Visit <em>BioQuest Diagnostics.</em></h2><p>Our listed area is Bariyatu, Ranchi. Confirm the exact location pin with the laboratory before travelling.</p></Reveal>
        <div className={styles.locationGrid}>
          <div className={styles.mapFrame}><iframe title="Map search for BioQuest Diagnostics near CN Honda Showroom, Bariyatu, Ranchi" src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div>
          <div className={styles.locationInfo}><img src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80" alt="Illustrative stock photograph of a healthcare reception" loading="lazy" /><span className={styles.placeholderTag}>ILLUSTRATIVE PHOTO — NOT VERIFIED BIOQUEST PREMISES</span><span className={styles.eyebrow}>OUR LOCATION</span><h3>BioQuest Diagnostics</h3><p>{address}</p><p className={styles.locationCaveat}>The public listing for Apple Diagnostics Centre is used as a location reference; please confirm the exact pin with BioQuest before travelling.</p><p><strong>Phone</strong><br /><a href={`tel:${phone}`}>+91 72502 61090</a></p><p><strong>Opening hours</strong><br />{openingHours || hoursNote}</p><a href={mapUrl} target="_blank" rel="noreferrer" className={styles.primaryButton}>Get Directions <span>↗</span></a></div>
        </div>
      </div>
    </section>
        <section className={`${styles.section} ${styles.formSection}`}>
      <div className={styles.wrap}>
        <div className={styles.formLayout}>
          <div className={styles.formVisual}><img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1100&q=85" alt="Illustrative stock photograph of a healthcare professional" /><span>Illustrative stock photography</span><div className={styles.formVisualCaption}><small>WE’RE LISTENING</small><h2>How Can We <em>Assist You?</em></h2><p>Share your question with us. Our team will help you understand the next step.</p></div></div>
          <div className={styles.formPanel}><span className={styles.eyebrow}>SEND AN ENQUIRY</span><h2>Let’s start a <em>conversation.</em></h2><p className={styles.formIntro}>Fill in the details below and we’ll get back to you.</p><ContactForm /></div>
        </div>
      </div>
    </section>
    <section className={`${styles.section} ${styles.faqSection}`}>
      <div className={styles.wrap}>
        <Reveal className={styles.sectionHead}><span className={styles.eyebrow}>NEED TO KNOW?</span><h2>Frequently asked <em>questions.</em></h2><p>Helpful starting points. For current test availability, policies and schedules, please confirm directly with the laboratory.</p></Reveal>
        <div className={styles.faqList}>{contactFaqs.map(([question, answer], index) => <article className={`${styles.faqItem} ${openFaq === index ? styles.faqOpen : ""}`} key={question}><button onClick={() => setOpenFaq(openFaq === index ? -1 : index)} aria-expanded={openFaq === index}><span>{question}</span><i>{openFaq === index ? "−" : "+"}</i></button><div className={styles.faqAnswer} aria-hidden={openFaq !== index}><p>{answer}</p></div></article>)}</div>
      </div>
    </section>

    <section className={styles.finalCta}><div className={styles.wrap}><span className={styles.eyebrow}>HERE WHEN YOU NEED US</span><h2>Better Healthcare Begins <em>with a Conversation.</em></h2><p>Have questions about diagnostic tests or health packages? Connect with our team for assistance.</p><div className={styles.finalActions}><a href={`tel:${phone}`} className={styles.goldButton}>Call Now</a><a href={waUrl} target="_blank" rel="noreferrer" className={styles.glassButton}>WhatsApp Us</a><Link href="/#book" className={styles.glassButton}>Book Appointment</Link></div></div></section>
  </main>;
}
