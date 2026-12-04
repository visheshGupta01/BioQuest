"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./AboutPage.module.css";

const photo = (id, width = 1200) => \`https://images.unsplash.com/\${id}?auto=format&fit=crop&w=\${width}&q=85\`;
const departments = [
  { name: "Pathology", text: "Examination of blood, urine and other biological samples to support disease diagnosis and health monitoring.", image: "/images/services/path.jpeg" },
  { name: "Microbiology", text: "Detection of microorganisms associated with infections, including bacteria, fungi, viruses and parasites.", image: "/images/services/micro.jpeg" },
  { name: "Histopathology", text: "Microscopic examination of tissue samples to identify diseases and abnormal cellular changes.", image: "/images/services/histo.jpeg" },
  { name: "Molecular Biology", text: "DNA and RNA-based laboratory testing to investigate infections and molecular abnormalities.", image: "/images/services/mole.jpeg" },
  { name: "Biochemistry", text: "Analysis of chemical substances in biological samples to assess metabolic and organ health.", image: photo("photo-1579684385127-1ef15d508118", 800) },
  { name: "Hematology", text: "Examination of blood cells and related parameters to support the diagnosis and monitoring of blood disorders.", image: photo("photo-1579154204601-01588f351e67", 800) },
];
const gallery = [
  { title: "Laboratory environment", image: photo("photo-1581093458791-9d42e3c6f4b7") },
  { title: "Diagnostic equipment", image: photo("photo-1582719471384-894fbb16e074") },
  { title: "Microscopy and analysis", image: photo("photo-1579154204601-01588f351e67") },
  { title: "Sample preparation", image: photo("photo-1583912267550-d4b8d9f4b6f4") },
  { title: "Healthcare professionals", image: photo("photo-1576091160399-112ba8d25d1d") },
  { title: "Patient reception", image: photo("photo-1629909613654-28e377c37b09") },
];
const values = [
  { icon: "◎", title: "Our Mission", text: "To provide reliable, accessible and patient-focused diagnostic services that support early detection and informed healthcare decisions." },
  { icon: "◈", title: "Our Vision", text: "To become a trusted diagnostic healthcare provider through continuous improvement, technology and commitment to patient care." },
  { icon: "✦", title: "Our Values", text: "Accuracy and reliability · Patient-first approach · Professional integrity · Quality and safety · Continuous improvement · Compassionate healthcare." },
];
const advantages = [
  ["♡", "Patient-Focused Healthcare", "A thoughtful, respectful experience at every step."],
  ["✓", "Quality Laboratory Testing", "Careful processes designed to support dependable results."],
  ["⌁", "Modern Diagnostic Technology", "Technology-led testing and laboratory workflows."],
  ["✚", "Professional Laboratory Team", "A commitment to expertise, care and responsible practice."],
  ["◷", "Convenient Appointment Booking", "Clear ways to connect with the team and plan a visit."],
  ["＋", "Preventive Health Checkups", "Health packages that encourage proactive conversations about wellbeing."],
];

function Reveal({ children, className = "" }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const node = document.querySelector(\`[data-reveal-id="\${id}"]\`);
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { setShown(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setShown(true); observer.disconnect(); }
    }, { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const id = ReactUseIdFallback();
  return <div data-reveal-id={id} className={\`\${styles.reveal} \${shown ? styles.revealed : ""} \${className}\`}>{children}</div>;
}
function ReactUseIdFallback() {
  const [id] = useState(() => \`reveal-\${Math.random().toString(36).slice(2)}\`);
  return id;
}

export default function AboutPage() {
  const [activeImage, setActiveImage] = useState(-1);
  useEffect(() => {
    const onKey = (event) => {
      if (activeImage < 0) return;
      if (event.key === "Escape") setActiveImage(-1);
      if (event.key === "ArrowRight") setActiveImage((value) => (value + 1) % gallery.length);
      if (event.key === "ArrowLeft") setActiveImage((value) => (value - 1 + gallery.length) % gallery.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = activeImage >= 0 ? "hidden" : "";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [activeImage]);

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroImage} />
        <div className={styles.heroShade} />
        <div className={styles.wrap}>
          <span className={styles.eyebrow}>ABOUT BIOQUEST DIAGNOSTICS</span>
          <h1>Precision in Diagnostics.<br /><em>Excellence in Healthcare.</em></h1>
          <p>Empowering healthier lives through reliable diagnostic services, modern technology and patient-focused care.</p>
          <span className={styles.tagline}>TEST TODAY <i>•</i> HEALTHIER TOMORROW</span>
        </div>
      </section>

      <section className={\`\${styles.section} \${styles.intro}\`}>
        <div className={styles.wrap}>
          <Reveal className={styles.introGrid}>
            <div className={styles.introVisual}>
              <img src={photo("photo-1584982751601-97dcc096659c")} alt="Illustrative photograph of a modern clinical laboratory" />
              <span className={styles.photoNote}>Illustrative laboratory photography</span>
              <span className={styles.cornerMark} />
            </div>
            <div className={styles.introCopy}>
              <span className={styles.eyebrow}>OUR STORY</span>
              <h2>Welcome to <em>BioQuest Diagnostics</em></h2>
              <p><strong>BioQuest Diagnostics – A Unit of Apple Diagnostic</strong>, is a diagnostic and pathology laboratory focused on providing reliable laboratory testing and patient-centred healthcare services.</p>
              <p>Our approach combines laboratory technology, professional expertise and attention to quality to support informed healthcare decisions.</p>
              <p>We believe that preventive healthcare and timely diagnostic testing play an important role in building a healthier tomorrow. Our goal is to make diagnostic services accessible, convenient and dependable.</p>
              <Link className={styles.textLink} href="/services">Discover our diagnostic services <span>→</span></Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className={\`\${styles.section} \${styles.valuesSection}\`}>
        <div className={styles.wrap}>
          <Reveal className={styles.sectionHead}>
            <span className={styles.eyebrow}>WHAT GUIDES US</span>
            <h2>Purpose at the heart of <em>every test.</em></h2>
            <p>Our mission, vision and values shape how we approach diagnostic care and every patient interaction.</p>
          </Reveal>
          <div className={styles.valuesGrid}>
            {values.map((item, index) => <Reveal key={item.title} className={styles.valueCard} >
              <div className={styles.valueIcon}>{item.icon}</div><span className={styles.cardIndex}>0{index + 1}</span>
              <h3>{item.title}</h3><p>{item.text}</p>
            </Reveal>)}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.wrap}>
          <Reveal className={styles.sectionHead}>
            <span className={styles.eyebrow}>OUR CAPABILITIES</span>
            <h2>Our diagnostic <em>expertise.</em></h2>
            <p>A multidisciplinary approach to laboratory testing, with each department supporting a different part of the diagnostic journey.</p>
          </Reveal>
          <div className={styles.departmentGrid}>
            {departments.map((item, index) => <Reveal key={item.name} className={styles.departmentCard}>
              <div className={styles.departmentImage}><img src={item.image} alt={\`\${item.name} laboratory — illustrative photograph\`} loading="lazy" /></div>
              <div className={styles.departmentBody}><span className={styles.cardIndex}>DEPARTMENT 0{index + 1}</span><h3>{item.name}</h3><p>{item.text}</p></div>
            </Reveal>)}
          </div>
          <div className={styles.centerAction}><Link className={styles.primaryButton} href="/services">Explore Our Services <span>→</span></Link></div>
        </div>
      </section>

      <section className={\`\${styles.section} \${styles.gallerySection}\`}>
        <div className={styles.wrap}>
          <Reveal className={styles.sectionHead}>
            <span className={styles.eyebrow}>A CLOSER LOOK</span>
            <h2>Our laboratory & <em>infrastructure.</em></h2>
            <p>A visual introduction to diagnostic environments and equipment. These stock photographs are illustrative placeholders, not verified BioQuest facility photographs.</p>
          </Reveal>
          <div className={styles.galleryGrid}>
            {gallery.map((item, index) => <button className={\`\${styles.galleryItem} \${styles[\`galleryItem\${index + 1}\`]}\`} key={item.title} onClick={() => setActiveImage(index)} aria-label={\`Open photo: \${item.title}\`}>
              <img src={item.image} alt={\`\${item.title} — illustrative stock photograph\`} loading="lazy" /><span>{item.title}<small>Illustrative image</small></span>
            </button>)}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.wrap}>
          <Reveal className={styles.sectionHead}>
            <span className={styles.eyebrow}>THE PEOPLE BEHIND THE PROCESS</span>
            <h2>Meet our <em>team.</em></h2>
            <p>Team profiles will be published after BioQuest supplies and approves the names, credentials and photographs of its professionals.</p>
          </Reveal>
          <div className={styles.teamGrid}>
            {["Pathologist / Medical Lead", "Laboratory Technologist", "Sample Collection Professional"].map((role, index) => <article className={styles.teamCard} key={role}>
              <div className={styles.teamPhoto}><img src={[photo("photo-1559839734-2b71ea197ec2", 700), photo("photo-1612349317150-e413f6a5b16d", 700), photo("photo-1582750433449-648ed127bb54", 700)][index]} alt="Stock placeholder portrait, not a BioQuest team member" /><span>PLACEHOLDER</span></div>
              <div className={styles.teamInfo}><span className={styles.cardIndex}>PROFILE AWAITING APPROVAL</span><h3>Team profile to be added</h3><p>{role}</p><small>Name, qualifications, expertise and professional introduction will be added after verification.</small></div>
            </article>)}
          </div>
        </div>
      </section>

      <section className={\`\${styles.section} \${styles.whySection}\`}>
        <div className={styles.wrap}>
          <Reveal className={styles.sectionHead}><span className={styles.eyebrow}>THE BIOQUEST APPROACH</span><h2>Why choose <em>BioQuest Diagnostics?</em></h2><p>We aim to make every step of the diagnostic experience clear, considered and patient-focused.</p></Reveal>
          <div className={styles.advantageGrid}>
            {advantages.map(([icon, title, text]) => <Reveal className={styles.advantageCard} key={title}><span>{icon}</span><h3>{title}</h3><p>{text}</p></Reveal>)}
          </div>
        </div>
      </section>

      <section className={styles.ctaSection}>
        <div className={styles.wrap}>
          <div className={styles.ctaBox}><div><span className={styles.eyebrow}>YOUR HEALTH, OUR PRIORITY</span><h2>Your Health Deserves <em>the Right Care.</em></h2><p>Discover our diagnostic services and preventive health packages designed to support your healthcare journey.</p></div>
            <div className={styles.ctaActions}><Link href="/services" className={styles.primaryButton}>Explore Services <span>→</span></Link><Link href="/health-packages" className={styles.lightButton}>View Health Packages</Link><Link href="/contact" className={styles.outlineButton}>Contact Us</Link></div>
          </div>
        </div>
      </section>

      {activeImage >= 0 && <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label="Laboratory photo gallery" onClick={() => setActiveImage(-1)}>
        <button className={styles.closeLightbox} onClick={() => setActiveImage(-1)} aria-label="Close gallery">×</button>
        <button className={styles.prevLightbox} onClick={(event) => { event.stopPropagation(); setActiveImage((activeImage - 1 + gallery.length) % gallery.length); }} aria-label="Previous image">‹</button>
        <figure onClick={(event) => event.stopPropagation()}><img src={gallery[activeImage].image} alt={gallery[activeImage].title} /><figcaption>{gallery[activeImage].title} · Illustrative stock photograph</figcaption></figure>
        <button className={styles.nextLightbox} onClick={(event) => { event.stopPropagation(); setActiveImage((activeImage + 1) % gallery.length); }} aria-label="Next image">›</button>
      </div>}
    </main>
  );
}
