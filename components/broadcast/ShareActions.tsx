"use client";

import { useState } from "react";
import styles from "./pages.module.css";

/** No social SDK, analytics, or external request until a visitor chooses to share. */
export function ShareActions({ path, title, text }: { path: string; title: string; text: string }) {
  const [message,setMessage] = useState("");
  const [fallback,setFallback] = useState("");
  const url = () => new URL(path,window.location.origin).href;
  async function copy() {
    const link = url();
    try {
      await navigator.clipboard.writeText(link);
      setMessage("Link copied.");
      setFallback("");
    } catch {
      setFallback(link);
      setMessage("Copy this link manually.");
    }
  }
  async function share() {
    if (!navigator.share) { await copy(); return; }
    try {
      await navigator.share({title,text,url:url()});
      setMessage("Share menu completed.");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      await copy();
    }
  }
  return <div className={styles.shareActions}>
    <button type="button" onClick={share}>Share</button>
    <button type="button" onClick={copy}>Copy link</button>
    {fallback && <input aria-label="Link to copy" value={fallback} readOnly onFocus={e=>e.target.select()}/>}
    <span role="status">{message}</span>
  </div>;
}
