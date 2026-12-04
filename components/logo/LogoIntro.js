"use client";
import { useEffect, useState } from "react";
export default function LogoIntro() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      if (!sessionStorage.getItem("bioquest-intro-seen")) {
        setShow(true);
        sessionStorage.setItem("bioquest-intro-seen", "1");
        const t = setTimeout(() => setShow(false), 2100);
        return () => clearTimeout(t);
      }
    } catch {}
  }, []);
  return (
    <section className="logo-stage" aria-label="BioQuest Diagnostics">
      <div className="logo-lockup">
        <span className="dna-mark" aria-hidden="true" />
        <img
          className="stage-logo"
          src="/bioquest-logo.svg"
          alt="BioQuest Diagnostics"
        />
      </div>
      {show && <span className="falling-drop" aria-hidden="true" />}
    </section>
  );
}
