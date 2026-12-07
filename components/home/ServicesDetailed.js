"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import styles from "./ServicesDetailed.module.css";

const SERVICES = [
  { id:"pathology", name:"Pathology", headline:"Understanding Health Through Accurate Diagnosis", image:"/images/services/path.jpeg", alt:"Pathology laboratory with microscope and diagnostic sample equipment", intro:"Pathology is a branch of medical science that focuses on studying diseases through the examination of blood, urine, tissues and other biological samples. It helps identify abnormalities, understand disease progression and support medical treatment decisions.", detail:"Laboratory specialists use microscopes, diagnostic instruments and analytical techniques to examine biological samples.", areas:["Anaemia and blood disorders","Infections and inflammation","Metabolic abnormalities","Organ-related health conditions"], tests:["Complete Blood Count (CBC)","Routine urine examination","Blood analysis","Body fluid examination"], benefits:["Supports early disease detection","Helps monitor health over time","Supports medical diagnosis"] },
  { id:"microbiology", name:"Microbiology", headline:"Identifying Infections at Their Source", image:"/images/services/micro.jpeg", alt:"Microbiology laboratory culture plates and testing equipment", intro:"Microbiology focuses on identifying microorganisms such as bacteria, viruses, fungi and parasites responsible for infections.", detail:"Laboratory techniques such as microbial culture, microscopy and sensitivity testing help identify infectious organisms and support appropriate treatment decisions.", areas:["Bacterial infections","Fungal infections","Urinary tract infections","Parasitic infections","Selected viral infections"], tests:["Blood culture","Urine culture","Bacterial identification","Fungal examination","Antibiotic sensitivity testing"], benefits:["Identifies infectious organisms","Supports targeted treatment decisions","Assists infection management"] },
  { id:"histopathology", name:"Histopathology", headline:"Precision Diagnosis at the Tissue Level", image:"/images/services/histo.jpeg", alt:"Histopathology microscope and stained tissue slides", intro:"Histopathology involves microscopic examination of tissue samples collected through biopsies or surgical procedures. It helps identify abnormal cellular structures, inflammation, tissue damage, tumours and cancer.", detail:"Tissue samples are processed, sectioned, stained and examined under specialized microscopes.", areas:["Cancerous and non-cancerous tumours","Abnormal tissue growth","Inflammatory conditions","Tissue damage","Cellular abnormalities"], tests:["Biopsy examination","Histological analysis","Tumour evaluation","Special staining"], benefits:["Supports cancer diagnosis","Enables detailed tissue assessment","Informs treatment planning"] },
  { id:"molecular-biology", name:"Molecular Biology", headline:"Advanced Diagnostics Beyond the Microscope", image:"/images/services/mole.jpeg", alt:"Molecular biology laboratory DNA and PCR testing equipment", intro:"Molecular biology uses advanced DNA and RNA-based diagnostic techniques to examine genetic material and molecular abnormalities associated with diseases.", detail:"Technologies such as Polymerase Chain Reaction (PCR) help identify specific genetic sequences associated with infections and certain genetic conditions.", areas:["Selected viral and bacterial infections","Genetic abnormalities","Inherited disorders","Disease-associated molecular changes"], tests:["PCR testing","DNA analysis","RNA analysis","Molecular infection screening","Selected genetic tests"], benefits:["Enables molecular assessment","Detects specific genetic material","Supports personalized healthcare decisions"] },
  { id:"biochemistry", name:"Biochemistry", headline:"Understanding the Chemistry of Your Health", intro:"Biochemistry involves measuring chemical substances, enzymes, proteins and other components present in blood and body fluids.", detail:"These investigations provide valuable information about organ function, metabolism and biochemical processes within the body.", areas:["Liver function","Kidney function","Blood sugar abnormalities","Cholesterol levels","Electrolyte imbalances","Metabolic disorders"], tests:["Liver Function Test (LFT)","Kidney Function Test (KFT)","Lipid Profile","Blood glucose","Serum creatinine","Electrolytes"], benefits:["Assesses organ function","Monitors metabolic health","Supports chronic disease management"] },
  { id:"haematology", name:"Haematology", headline:"Comprehensive Blood Health Assessment", intro:"Haematology is the study of blood, blood-forming tissues and blood-related disorders. It examines red blood cells, white blood cells, platelets and other blood components.", detail:"These investigations help healthcare professionals identify abnormalities associated with various medical conditions.", areas:["Anaemia","Blood cell abnormalities","Platelet disorders","Signs of infection","Selected blood-related diseases"], tests:["Complete Blood Count (CBC)","Haemoglobin","Platelet count","Peripheral blood smear","ESR"], benefits:["Assesses blood health","Detects blood-related abnormalities","Supports medical monitoring"] },
  { id:"serology", name:"Serology", headline:"Detecting Infections Through Antibody and Antigen Testing", intro:"Serology involves examining blood serum to detect specific antibodies and antigens associated with infections and immune responses.", detail:"These tests help healthcare professionals investigate selected infectious diseases and evaluate previous exposure to certain microorganisms.", areas:["Selected viral infections","Selected bacterial infections","Antibody responses","Previous exposure to certain infectious organisms","Selected infectious disease markers"], tests:["Hepatitis B surface antigen","Hepatitis C antibody","Dengue antibody testing","Selected antigen and antibody tests"], benefits:["Supports infection diagnosis","Assesses antibody responses","Aids appropriate clinical evaluation"] },
  { id:"immunology", name:"Immunology", headline:"Understanding the Body's Natural Defence System", intro:"Immunology focuses on studying the immune system and its responses to infections, allergens and other substances.", detail:"Laboratory immunology investigations measure specific antibodies, immune proteins and other markers to support the evaluation of immune-related disorders.", areas:["Autoimmune disorders","Allergic responses","Immune system abnormalities","Selected immunodeficiency conditions","Inflammatory conditions"], tests:["Antinuclear Antibody (ANA)","Rheumatoid factor","Immunoglobulin testing","IgE testing","Selected autoimmune markers"], benefits:["Assesses immune system activity","Supports autoimmune disease investigation","Helps monitor immune-related conditions"] },
  { id:"liquid-chromatography", name:"Liquid Chromatography", headline:"Advanced Separation Technology for Precise Analysis", intro:"Liquid Chromatography is an analytical laboratory technique used to separate, identify and measure individual chemical components within a liquid sample.", detail:"Advanced techniques such as High-Performance Liquid Chromatography (HPLC) allow laboratory specialists to analyze selected compounds and biomarkers with high analytical precision.", areas:["Selected haemoglobin abnormalities","Long-term blood glucose control","Selected medication concentrations","Specific biochemical compounds","Selected metabolic markers"], tests:["HPLC-based HbA1c testing","Haemoglobin variant analysis","Selected therapeutic drug monitoring","Specialized biochemical analysis"], benefits:["Separates complex sample components","Measures selected compounds precisely","Supports specialized laboratory investigations"] },
  { id:"clinical-chemistry", name:"Clinical Chemistry", headline:"Analyzing Body Fluids for Better Clinical Insights", intro:"Clinical Chemistry involves the quantitative analysis of chemical substances in blood, urine and other body fluids.", detail:"It provides important information about metabolic processes, electrolyte balance, organ function and biochemical changes associated with medical conditions. Clinical Chemistry and Biochemistry are closely related disciplines and are presented here as complementary categories.", areas:["Blood glucose levels","Cholesterol and triglycerides","Liver and kidney function","Electrolyte balance","Protein and enzyme levels","Metabolic abnormalities"], tests:["Serum glucose","Cholesterol","Urea","Creatinine","Bilirubin","Total protein","Calcium, sodium and potassium"], benefits:["Supports routine health assessment","Enables biochemical monitoring","Supports clinical diagnosis"] },
  { id:"hormone-endocrine", name:"Hormone and Endocrine Testing", headline:"Restoring Balance Through Better Understanding", intro:"Hormone testing measures the chemical messengers responsible for regulating metabolism, growth, reproduction, stress responses and other important body functions.", detail:"These investigations help evaluate endocrine gland function and identify hormonal imbalances.", areas:["Thyroid disorders","Hormonal imbalances","Reproductive health","Metabolic abnormalities","Selected adrenal gland conditions"], tests:["TSH, T3 and T4","Cortisol","Insulin","Prolactin","Testosterone","Reproductive hormone testing"], benefits:["Assesses hormonal health","Supports endocrine disorder investigation","Helps monitor treatment"] },
  { id:"cardiac-screening", name:"Cardiac Health Screening", headline:"Taking Care of Your Heart", intro:"Cardiac health screening involves laboratory investigations that help evaluate cardiovascular risk factors and support heart health assessment.", detail:"Monitoring cholesterol, blood sugar and other relevant biomarkers helps healthcare professionals understand cardiovascular risks and recommend appropriate preventive measures.", areas:["High cholesterol","Cardiovascular risk factors","Lipid abnormalities","Metabolic risk factors","Selected heart-related abnormalities"], tests:["Lipid Profile","HDL","LDL","Triglycerides","Selected cardiac biomarkers when clinically indicated"], benefits:["Assesses cardiovascular risk","Supports preventive healthcare","Helps monitor heart health"] },
  { id:"diabetes-metabolic", name:"Diabetes and Metabolic Screening", headline:"Better Monitoring for a Healthier Future", intro:"Diabetes and metabolic screening focuses on measuring blood glucose levels and evaluating how the body processes sugar and other nutrients.", detail:"These investigations support the diagnosis and monitoring of diabetes, prediabetes and selected metabolic disorders.", areas:["Diabetes","Prediabetes","Abnormal blood sugar levels","Long-term glucose control","Selected metabolic abnormalities"], tests:["Fasting blood glucose","Postprandial blood glucose","HbA1c","Random blood glucose","Insulin testing"], benefits:["Identifies blood sugar abnormalities","Supports diabetes management","Enables long-term health monitoring"] },
  { id:"preventive-checkups", name:"Preventive Health Checkups", headline:"Prevention Begins with Awareness", intro:"Preventive health checkups combine selected laboratory investigations to provide a broader understanding of an individual's health.", detail:"Appropriate screening based on age, medical history and risk factors can help identify certain health abnormalities before noticeable symptoms develop.", areas:["General health and wellness","Vitamin deficiencies","Blood sugar levels","Cholesterol levels","Liver and kidney function","Blood-related abnormalities"], tests:["CBC","Vitamin D","Vitamin B12","Thyroid profile","Lipid profile","Liver and kidney function tests, as appropriate"], benefits:["Encourages proactive healthcare","Can identify potential health concerns","Supports regular wellness monitoring"] },
  { id:"clinical-pathology", name:"Clinical Pathology", headline:"Detailed Examination for Everyday Healthcare", intro:"Clinical pathology includes the examination of urine, stool and other biological fluids to identify abnormalities associated with infections, metabolic disorders and other medical conditions.", detail:"These investigations provide valuable diagnostic information and support routine clinical assessment.", areas:["Urinary abnormalities","Selected urinary tract infections","Intestinal parasites","Digestive system abnormalities","Selected body fluid abnormalities"], tests:["Routine urine examination","Stool examination","Urine microscopy","Body fluid analysis"], benefits:["Supports routine disease investigation","Assesses possible infections","Provides information for medical diagnosis"] }
];

function RevealCard({ service, index, onVisible }) {
  return null;
}

export default function ServicesDetailed() {
  const [activeService, setActiveService] = useState(SERVICES[0].id);
  const [revealed, setRevealed] = useState({});
  const [imageOverrides, setImageOverrides] = useState({});
  const services = useMemo(() => SERVICES.map((service) => ({ ...service, image: imageOverrides[service.id] || service.image || "" })), [imageOverrides]);

  useEffect(() => {
    let active = true;
    fetch("/api/public/site-content", { cache: "no-store" }).then((r) => r.json()).then((data) => {
      if (!active || !data.success || !Array.isArray(data.content?.services)) return;
      const overrides = {};
      data.content.services.forEach((item) => {
        const key = String(item.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
        const match = SERVICES.find((service) => service.name.toLowerCase().replace(/[^a-z0-9]+/g, "") === key);
        if (match && item.image) overrides[match.id] = item.image;
      });
      setImageOverrides(overrides);
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const nodes = SERVICES.map(({ id }) => document.getElementById(id)).filter(Boolean);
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
  }, []);

  function jumpToService(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  return (
    <main className={styles.page}>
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

      <nav className={styles.serviceNav} aria-label="Service categories">
        <div className={styles.navInner}>
          <span className={styles.navLabel}>EXPLORE SERVICES</span>
          {services.map((service) => <button key={service.id} type="button" onClick={() => jumpToService(service.id)} className={activeService === service.id ? styles.active : ""} aria-current={activeService === service.id ? "location" : undefined}>{service.name}</button>)}
        </div>
      </nav>

      <section className={styles.services} aria-label="Diagnostic services">
        <div className={styles.sectionIntro}><span>OUR SERVICES</span><h2>Laboratory expertise, explained.</h2><p>Explore our diagnostic disciplines, common investigations and the role each may play in clinical assessment.</p></div>
        <div className={styles.container}>
          {services.map((service, index) => (
            <article className={`${styles.serviceCard} ${index % 2 === 0 ? styles.fromLeft : styles.fromRight} ${revealed[service.id] ? styles.revealed : ""}`} id={service.id} key={service.id}>
              <div className={styles.photoWrap}>
                {service.image ? <img src={service.image} alt={service.alt || `${service.name} laboratory service`} loading={index === 0 ? "eager" : "lazy"} /> : <div className={styles.imagePending}><span> BIOQUEST DIAGNOSTICS </span><strong>{service.name}</strong><small>Original service photograph to be supplied</small></div>}
                <span className={styles.photoNumber}>{String(index + 1).padStart(2, "0")} <i>/ 15</i></span>
              </div>
              <div className={styles.content}>
                <div className={styles.cardEyebrow}>BIOQUEST DIAGNOSTICS <span>•</span> SERVICE {String(index + 1).padStart(2, "0")}</div>
                <h2>{service.name}</h2><h3 className={styles.headline}>{service.headline}</h3>
                <p className={styles.lead}>{service.intro}</p><p className={styles.detail}>{service.detail}</p>
                <div className={styles.infoBlock}><h4>What It Helps Detect or Assess</h4><div className={styles.pills}>{service.areas.map((item) => <span key={item}>{item}</span>)}</div></div>
                <div className={styles.infoBlock}><h4>Key Tests</h4><div className={styles.pills}>{service.tests.map((item) => <span key={item}>{item}</span>)}</div></div>
                <div className={styles.infoBlock}><h4>Diagnostic Benefits</h4><ul>{service.benefits.map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul></div>
                <Link className={styles.learnLink} href="/contact">Enquire about this service <span aria-hidden="true">→</span></Link>
              </div>
            </article>
          ))}
          <p className={styles.disclaimer}>Test availability and suitability vary. Please confirm specific investigations and preparation requirements directly with BioQuest Diagnostics and your healthcare professional.</p>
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
