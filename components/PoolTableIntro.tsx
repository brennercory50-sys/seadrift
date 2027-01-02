"use client";

import { useEffect, useRef } from "react";
import styles from "./PoolTableIntro.module.css";

const SESSION_KEY = "seadrift-pool-intro-v3";
/** Keep in step with the `exit` animation length in the stylesheet. */
const DURATION_MS = 2400;

/* Runs as the HTML is parsed, before React loads: same rules as the effect
   (home page only, once per session, never with reduced motion). */
const EARLY_START = `(function(){try{var e=document.currentScript.previousElementSibling;if(!e||location.pathname!=="/"||document.visibilityState!=="visible"||matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("${SESSION_KEY}"))return;sessionStorage.setItem("${SESSION_KEY}","1");e.dataset.active="true";e.dataset.early="1"}catch(_){}})()`;

/** Decorative first-entry intro, never a gate for content or QR menu visits. */
export function PoolTableIntro() {
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // The inline script below may already have started the intro before the
    // page hydrated, so the site never flashes up first.
    const early = element.dataset.early === "1";
    if (!early || started.current) {
      if (window.location.pathname !== "/" ||
          document.visibilityState !== "visible" ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
          (!started.current && performance.now() > 2200)) return;
      try {
        if (sessionStorage.getItem(SESSION_KEY) && !started.current) return;
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Fail open when storage is unavailable.
        return;
      }
    }
    const dismiss = () => { delete element.dataset.active; };
    started.current = true;
    element.dataset.active = "true";
    // Started early: only the time that is left. The stylesheet hides the
    // overlay on its own at the end either way, so it can never block the page.
    const timer = window.setTimeout(dismiss, early ? Math.max(400, DURATION_MS - performance.now()) : DURATION_MS);
    window.addEventListener("pointerdown", dismiss, { once: true, passive: true });
    window.addEventListener("keydown", dismiss, { once: true });
    document.addEventListener("visibilitychange", dismiss);
    window.addEventListener("pagehide", dismiss);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("keydown", dismiss);
      document.removeEventListener("visibilitychange", dismiss);
      window.removeEventListener("pagehide", dismiss);
      dismiss();
    };
  }, []);

  return (
    <>
    <div ref={ref} className={styles.intro} aria-hidden="true" suppressHydrationWarning>
      <div className={styles.ambient} />
      <div className={styles.lamp}>
        <span className={styles.lampCord} />
        <span className={styles.lampShade} />
        <span className={styles.lampCone} />
      </div>
      <div className={styles.scene}>
        <div className={styles.tableShadow} />
        <div className={styles.table}>
          <div className={styles.apron} />
          <div className={styles.rail}>
            <div className={styles.felt}>
              <span className={styles.lightPool} />
              <span className={styles.logoGlow} />
              <span className={styles.logo} />
              <span className={styles.impact} />
              <span className={styles.cueBall} />
              {/* A six-ball rack: one, two, then three across. */}
              <span className={`${styles.ball} ${styles.gold}`} />
              <span className={`${styles.ball} ${styles.red}`} />
              <span className={`${styles.ball} ${styles.blue}`} />
              <span className={`${styles.ball} ${styles.green}`} />
              <span className={`${styles.ball} ${styles.eight}`}>8</span>
              <span className={`${styles.ball} ${styles.orange}`} />
            </div>
            <i className={styles.pocket} /><i className={styles.pocket} />
            <i className={styles.pocket} /><i className={styles.pocket} />
            <i className={styles.pocket} /><i className={styles.pocket} />
          </div>
        </div>
      </div>
      <div className={styles.caption}>
        <span>ORMOND BEACH</span>
        <strong>GAME ON.</strong>
        <span>SEADRIFT SPORTS BAR &amp; GRILL</span>
      </div>
      <div className={styles.vignette} />
      <div className={styles.flash} />
      <div className={styles.sweep} />
    </div>
    <script dangerouslySetInnerHTML={{ __html: EARLY_START }} />
    </>
  );
}
