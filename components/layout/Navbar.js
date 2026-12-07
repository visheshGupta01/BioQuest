"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { label: "Discover", href: "/#discover" },
    { label: "About", href: "/about", route: true },
    { label: "Services", href: "/services", route: true },
    { label: "Packages", href: "/health-packages", route: true },
    { label: "Home Collection", href: "/#collection" },
    { label: "Contact", href: "/contact", route: true },
  ];
  const active = (item) => item.route && pathname === item.href;
  return (
    <>
      <div className="topbar"><div className="container">
        <Link
          href="/contact"
          className={`topbar-announcement${pathname === "/contact" ? " is-selected" : ""}`}
          aria-current={pathname === "/contact" ? "page" : undefined}
        >
          <strong>New:</strong> Home sample collection now available in select locations
        </Link>
        <span>Call ahead to confirm opening hours</span>
      </div></div>
      <header className="site-header">
        <div className="container nav">
          <Link className="brand" href="/#home" aria-label="BioQuest Diagnostics home" onClick={() => setMenuOpen(false)}>
            <img src="/logo.png" alt="BioQuest Diagnostics" />
          </Link>
          <nav className={`navlinks ${styles.links}`} aria-label="Main navigation">
            {links.map((item) => <Link key={item.label} href={item.href} className={active(item) ? styles.active : ""} aria-current={active(item) ? "page" : undefined}>{item.label}</Link>)}
            <Link href="/#book" className="navcta">Book a Test →</Link>
          </nav>
          <button className={`menu ${styles.menuButton}`} type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((value) => !value)}>
            {menuOpen ? "×" : "☰"}
          </button>
        </div>
        {menuOpen && <nav id="mobile-navigation" className={styles.mobilePanel} aria-label="Mobile navigation">
          {links.map((item) => <Link key={item.label} href={item.href} className={active(item) ? styles.active : ""} aria-current={active(item) ? "page" : undefined} onClick={() => setMenuOpen(false)}>{item.label}</Link>)}
          <Link href="/#book" className={styles.mobileCta} onClick={() => setMenuOpen(false)}>Book a Test →</Link>
        </nav>}
      </header>
    </>
  );
}
