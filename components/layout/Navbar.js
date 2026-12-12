"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const scrollToHash = () => {
      const hash = window.location.hash;
      if (!hash || pathname !== "/") return;

      const targetId = decodeURIComponent(hash.slice(1));
      let firstFrame;
      let secondFrame;
      firstFrame = window.requestAnimationFrame(() => {
        secondFrame = window.requestAnimationFrame(() => {
          document.getElementById(targetId)?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        });
      });

      return () => {
        window.cancelAnimationFrame(firstFrame);
        window.cancelAnimationFrame(secondFrame);
      };
    };

    const cancelScroll = scrollToHash();
    window.addEventListener("hashchange", scrollToHash);
    return () => {
      cancelScroll?.();
      window.removeEventListener("hashchange", scrollToHash);
    };
  }, [pathname]);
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
      <header className="site-header">
        <div className="container nav">
          <Link className="brand" href="/#home" aria-label="BioQuest Pathlabs home" onClick={() => setMenuOpen(false)}>
            <img src="/logo.png" alt="BioQuest Pathlabs" />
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
