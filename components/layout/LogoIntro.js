"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./LogoIntro.module.css";

const INTRO_KEY = "bioquest-logo-intro-seen";

export default function LogoIntro() {
  const [visible, setVisible] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(INTRO_KEY)) return;
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      // Continue with the intro when browser storage is unavailable.
    }

    setVisible(true);

    const fallback = window.setTimeout(() => setVisible(false), 15000);
    return () => window.clearTimeout(fallback);
  }, []);

  const dismiss = () => setVisible(false);

  if (!visible) return null;

  return (
    <div className={styles.overlay} role="presentation" onAnimationEnd={(event) => {
      if (event.target === event.currentTarget && event.animationName === styles.exit) {
        dismiss();
      }
    }}>
      <video
        ref={videoRef}
        className={styles.video}
        src="/videos/intro.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={dismiss}
        onError={dismiss}
        aria-label="BioQuest Path Labs logo introduction"
      />
      <button className={styles.skip} type="button" onClick={dismiss} aria-label="Skip logo introduction">
        Skip
      </button>
    </div>
  );
}
