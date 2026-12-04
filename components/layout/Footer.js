"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./Footer.module.css";

const phone = "+918420072725";
const email = "bioquestpathlabs2026@gmail.com";
const address = "222/1, MC Garden Rd, Jheel Bagan, 2nd Lane, CRPFCamp, Kolkata, West Bengal 700030";

function Icon({ name, size = 18 }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  const paths = {
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    phone: <><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 1.7L7.7 9.5a16 16 0 0 0 6.8 6.8l1.3-1.3a2 2 0 0 1 1.7-.6l2.8.5a2 2 0 0 1 1.7 2Z" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    arrow: <><path d="M12 19V5" /><path d="m5 12 7-7 7 7" /></>,
    whatsapp: <><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.6A8.5 8.5 0 1 1 20.5 11.5Z" /><path d="M8.5 8.2c.4 2.8 2.5 4.9 5.3 5.3l1.1-1.1 2 .8c-.2 1.3-1.2 2.1-2.5 2.1-3.6-.3-6.8-3.5-7.1-7.1 0-1.3.8-2.3 2.1-2.5l.8 2-1.7.5Z" /></>
  };
  return <svg {...common}>{paths[name]}</svg>;
}
const groups = [
  { title: "Quick Links", links: [["Home","/#home"],["About Us","/#discover"],["Our Services","/services"],["Health Packages","/health-packages"],["Patient Reviews","/#patient-reviews"],["Contact Us","#footer-contact"]] },
  { title: "Our Services", links: [["Pathology","/services#pathology"],["Microbiology","/services#microbiology"],["Histopathology","/services#histopathology"],["Molecular Biology","/services#molecular-biology"],["Health Checkup Packages","/health-packages"],["Home Sample Collection","/#collection"]] }
];
const policy = (subject) => `mailto:${email}?subject=${encodeURIComponent(subject)}`;

export default function Footer() {
  const ref = useRef(null);
  const [visible,setVisible] = useState(false);
  const [addressEmail,setAddressEmail] = useState("");
  useEffect(() => {
    const node=ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { setVisible(true); return; }
    const observer=new IntersectionObserver(([entry])=>{ if(entry.isIntersecting){setVisible(true);observer.disconnect();} },{threshold:.08});
    observer.observe(node);
    return ()=>observer.disconnect();
  },[]);
  const subscribe=(event)=>{
    event.preventDefault();
    const subject="Newsletter subscription request";
    const body=`Please add ${addressEmail.trim()} to the Bio-Quest Path Labs newsletter.`;
    window.location.href=`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  return <footer ref={ref} id="site-footer" className={`${styles.footer} ${visible?styles.visible:""}`}>
    <div className={styles.inner}>
      <div className={styles.top}>
        <div className={styles.brandLine}><strong>BIO-QUEST PATH LABS</strong><span>Test Today <i>•</i> Healthier Tomorrow</span></div>
        <form className={styles.newsletter} onSubmit={subscribe}>
          <label htmlFor="footer-newsletter">Get health updates in your inbox</label>
          <div className={styles.newsletterControls}><span className={styles.mailIcon}><Icon name="mail"/></span><input id="footer-newsletter" type="email" placeholder="Enter your email address" value={addressEmail} onChange={e=>setAddressEmail(e.target.value)} required/><button type="submit">Subscribe <span>→</span></button></div>
          <small>Opens your email app to send a subscription request.</small>
        </form>
      </div>
      <div className={styles.divider}/>
      <div className={styles.columns}>
        <section className={styles.brandColumn} id="footer-contact">
          <a href="/#home" className={styles.logoLink}><img src="/logo.png" alt="Bio-Quest Path Labs"/></a>
          <p className={styles.description}>Bio-Quest Path Labs is committed to delivering accurate, reliable and advanced diagnostic services to support better healthcare and healthier lives.</p>
          <ul className={styles.contactList}>
            <li><Icon name="phone"/><a href="tel:+918420072725">{phone}</a></li>
            <li><Icon name="mail"/><a href={`mailto:${email}`}>{email}</a></li>
            <li><Icon name="pin"/><a href="https://www.google.com/maps/search/?api=1&query=222%2F1%2C+MC+Garden+Rd%2C+Jheel+Bagan%2C+Kolkata%2C+West+Bengal+700030" target="_blank" rel="noreferrer">{address}</a></li>
          </ul>
          <a className={styles.whatsapp} href="https://wa.me/918420072725" target="_blank" rel="noreferrer"><Icon name="whatsapp"/> Chat on WhatsApp</a>
        </section>
        {groups.map(group=><nav className={styles.linkColumn} aria-label={group.title} key={group.title}><h3>{group.title}</h3><ul>{group.links.map(([label,href])=><li key={label}><a href={href}>{label}</a></li>)}</ul></nav>)}
        <nav className={styles.linkColumn} aria-label="Help and support"><h3>Help &amp; Support</h3><ul>
          <li><a href={policy("Privacy Policy request")}>Privacy Policy</a></li>
          <li><a href={policy("Terms and Conditions request")}>Terms &amp; Conditions</a></li>
          <li><a href={policy("Refund and Cancellation Policy request")}>Refund &amp; Cancellation Policy</a></li>
          <li><a href={policy("Frequently Asked Questions")}>Frequently Asked Questions</a></li>
          <li><a href="#footer-contact">Contact Us</a></li>
        </ul></nav>
      </div>
      <div className={styles.bottom}><p>© 2026 Bio-Quest Path Labs. All Rights Reserved.</p><div className={styles.bottomActions}><a className={styles.contactButton} href="tel:+918420072725"><Icon name="phone" size={16}/> Contact Us</a><button className={styles.topButton} type="button" onClick={()=>window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})} aria-label="Back to top"><Icon name="arrow" size={17}/></button></div></div>
    </div>
  </footer>;
}
