"use client";

import { useEffect, useRef } from "react";
import styles from "./PoolTableIntro.module.css";

const SESSION_KEY = "seadrift-pool-intro-v2";

/** Decorative first-entry intro, never a gate for content or QR menu visits. */
export function PoolTableIntro() {
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || window.location.pathname !== "/" ||
        document.visibilityState !== "visible" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        performance.now() > 2200) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY) && !started.current) return;
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Fail open when storage is unavailable.
      return;
    }
    const dismiss = () => { delete element.dataset.active; };
    started.current = true;
    element.dataset.active = "true";
    const timer = window.setTimeout(dismiss, 2050);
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
    <div ref={ref} className={styles.intro} aria-hidden="true">
      <div className={styles.ambient} />
      <div className={styles.vignette} />
      <div className={styles.scene}>
        <div className={styles.tableShadow} />
        <div className={styles.table}>
          <div className={styles.apron} />
          <div className={styles.rail}>
            <div className={styles.felt}>
              <span className={styles.logoGlow} />
              <span className={styles.logo} />
              <span className={styles.cueBall} />
              <span className={styles.eightBall}>8</span>
              <span className={styles.goldBall} />
              <span className={styles.redBall} />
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
      <div className={styles.sweep} />
      <div className={styles.lightSweep} />
    </div>
  );
}
