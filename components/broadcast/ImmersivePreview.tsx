"use client";
import {useState} from "react";
import styles from "./immersive.module.css";
export function ImmersivePreview(){
 const [active,setActive]=useState(false);
 return <section className={styles.panel} aria-labelledby="immersive-title"><div className={styles.copy}><p>SEADRIFT / IMMERSIVE LAB</p><h2 id="immersive-title">Break the rack.</h2><p>Explore real-time 3D billiards.</p><a href="/events">Explore events →</a></div><button className={styles.button} onClick={()=>setActive(!active)}>{active?"Close 3D preview":"Open 3D preview"}</button>{active&&<iframe title="Interactive 3D billiards concept" src="/immersive/pool.html" sandbox="allow-scripts" style={{width:"100%",height:"clamp(420px,65vw,620px)",border:0}}/>}</section>
}
