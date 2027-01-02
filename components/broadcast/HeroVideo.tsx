"use client";

import Image from "next/image";
import mainRoom from "@/public/photos/main-room.jpg";
import { useEffect,useRef,useState } from "react";
import styles from "./broadcast.module.css";

/** Poster is always present. Only eligible desktops autoplay; mobile is opt-in. */
export function HeroVideo() {
  const video=useRef<HTMLVideoElement>(null);
  const requested=useRef(false);
  const visible=useRef(false);
  const [playing,setPlaying]=useState(false);
  const [failed,setFailed]=useState(false);

  function play(el:HTMLVideoElement) {
    if(!el.getAttribute("src")) el.src="/hero.mp4";
    void el.play().catch(()=>{});
  }

  useEffect(()=>{
    const el=video.current;
    if(!el) return;
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection;
    const auto=()=>!motion.matches && window.matchMedia("(min-width: 1000px) and (pointer: fine)").matches && !connection?.saveData && !/^(slow-2g|2g|3g)$/.test(connection?.effectiveType ?? "");
    const update=()=>{
      if(document.visibilityState !== "visible" || !visible.current){el.pause();return;}
      if(requested.current) play(el);
    };
    let ready = false;
    const defer = window.setTimeout(() => {
      ready = true;
      if (visible.current && auto() && !el.getAttribute("src")) {
        requested.current = true;
        update();
      }
    }, 2500);
    const observer=new IntersectionObserver(entries=>{
      visible.current=entries.some(e=>e.isIntersecting);
      if(ready && visible.current && auto() && !el.getAttribute("src")) requested.current=true;
      update();
    },{threshold:0.25});
    const onMotion=()=>{if(motion.matches){requested.current=false;el.pause();}};
    observer.observe(el);
    document.addEventListener("visibilitychange",update);
    motion.addEventListener("change",onMotion);
    return ()=>{window.clearTimeout(defer);observer.disconnect();el.pause();document.removeEventListener("visibilitychange",update);motion.removeEventListener("change",onMotion);};
  },[]);
  function toggle(){
    const el=video.current;
    if(!el)return;
    if(el.paused){setFailed(false);requested.current=true;play(el);}
    else {requested.current=false;el.pause();}
  }
  return <>
    <div className={styles.heroMedia} aria-hidden="true">
      <Image className={styles.heroPoster} src={mainRoom} alt="" fill preload sizes="100vw" quality={75} />
      <video ref={video} className={styles.heroVideo} data-playing={playing} muted loop playsInline preload="none" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>{requested.current=false;setFailed(true);setPlaying(false);}} />
    </div>
    <button type="button" className={styles.heroToggle} onClick={toggle} aria-pressed={playing} aria-label={playing?"Pause background video":"Play background video"} title={failed?"Video unavailable — try again":undefined}>
      <svg viewBox="0 0 24 24" aria-hidden="true">{playing?<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>:<path d="M8 5v14l11-7z"/>}</svg>
    </button>
  </>;
}
