"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./broadcast.module.css";

/*
 * The homepage's background video, with a pause / play button.
 * Autoplay can be blocked (Low Power Mode on iPhone, "reduce motion", data
 * savers), so the button always shows the real state and starts the video
 * when tapped. People who ask for less motion get the still picture first.
 */
export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    // The browser may have started the video before this code loaded, so
    // always read the real state instead of assuming one.
    const sync = () => setPlaying(!el.paused);
    el.addEventListener("play", sync);
    el.addEventListener("pause", sync);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.pause();
    } else {
      el.play().catch(() => {
        /* blocked: the poster stays and the button offers Play */
      });
    }
    const frame = requestAnimationFrame(sync);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("play", sync);
      el.removeEventListener("pause", sync);
    };
  }, []);

  function toggle() {
    const el = video.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  }

  return (
    <>
      <div className={styles.heroMedia} aria-hidden="true">
        <video
          ref={video}
          className={styles.heroVideo}
          data-playing={playing}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/photos/main-room.jpg"
        >
          <source src="/hero.mp4" type="video/mp4" />
        </video>
      </div>
      <button
        type="button"
        className={styles.heroToggle}
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "Pause background video" : "Play background video"}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}
        </svg>
      </button>
    </>
  );
}
