"use client";
import { useEffect, useState } from "react";
import styles from "./WhatsAppFloat.module.css";
const message = "Hello BioQuest Diagnostics! I would like to know more about your diagnostic tests and health packages.";
export default function WhatsAppFloat() {
  const [phoneNumber, setPhoneNumber] = useState("");
  useEffect(() => { let active = true; fetch("/api/public/site-content", { cache: "no-store" }).then((r) => r.json()).then((data) => { if (active && data.success) setPhoneNumber(String(data.content?.contact?.whatsapp || data.content?.contact?.phone || "").replace(/\D/g, "")); }).catch(() => {}); return () => { active = false; }; }, []);
  const href = phoneNumber ? `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}` : "";
  if (!href) return null;
  return <a className={styles.button} href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat with BioQuest Diagnostics on WhatsApp">
    <span className={styles.tooltip}>Chat with us</span>
    <svg viewBox="0 0 32 32" className={styles.icon} aria-hidden="true"><path fill="currentColor" d="M16.02 3C8.86 3 3.04 8.78 3.04 15.9c0 2.27.6 4.49 1.75 6.45L3 29l6.85-1.78a13.1 13.1 0 0 0 6.16 1.55h.01c7.15 0 12.97-5.79 12.97-12.9A12.8 12.8 0 0 0 16.02 3Zm0 23.57h-.01a10.9 10.9 0 0 1-5.55-1.51l-.4-.24-4.07 1.06 1.09-3.94-.26-.41a10.67 10.67 0 0 1-1.66-5.63c0-6.03 4.91-10.93 10.95-10.93 2.92 0 5.67 1.14 7.73 3.2a10.84 10.84 0 0 1 3.2 7.72c0 6.03-4.92 10.93-11.02 10.93Zm6.02-8.19c-.33-.16-1.95-.96-2.25-1.07-.3-.11-.52-.16-.74.16-.22.33-.85 1.07-1.04 1.29-.19.22-.38.25-.71.08-.33-.16-1.39-.51-2.65-1.63-.98-.87-1.64-1.95-1.83-2.28-.19-.33-.02-.51.14-.67.15-.15.33-.38.49-.57.16-.19.22-.33.33-.55.11-.22.05-.41-.03-.57-.08-.16-.74-1.78-1.01-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.41-.3.33-1.15 1.12-1.15 2.74s1.18 3.18 1.34 3.4c.16.22 2.31 3.52 5.59 4.94.78.34 1.39.54 1.87.69.79.25 1.51.21 2.08.13.63-.09 1.95-.8 2.22-1.57.27-.77.27-1.43.19-1.57-.08-.14-.3-.22-.63-.38Z"/></svg>
  </a>;
}