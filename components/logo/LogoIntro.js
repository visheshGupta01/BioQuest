"use client";

import { useEffect, useState } from "react";
import styles from "./LogoIntro.module.css";

const INTRO_VIDEO = "/videos/bioquest-logo-intro.mp4";
const LOOP_VIDEO = "/videos/bioquest-dna-loop.mp4";

export default function LogoIntro() {
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("bioquest-intro-seen")) return;
      sessionStorage.setItem("bioquest-intro-seen", "1");
      setShowIntro(true);
    } catch {
      // If session storage is unavailable, still show the intro for this visit.
      setShowIntro(true);
    }
  }, []);

  return (
    <>
      {showIntro && (
        <div className={styles.introOverlay} aria-label="BioQuest Diagnostics introduction">
          <video
            className={styles.introVideo}
            src={INTRO_VIDEO}
            autoPlay
            muted
            playsInline
            preload="auto"
            onEnded={() => setShowIntro(false)}
            onError={() => setShowIntro(false)}
          />
        </div>
      )}

      <section className={styles.logoStage} aria-label="BioQuest Diagnostics animated logo">
        <video
          className={styles.loopVideo}
          src={LOOP_VIDEO}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Continuously animated BioQuest DNA logo"
        />
      </section>
    </>
  );
}
