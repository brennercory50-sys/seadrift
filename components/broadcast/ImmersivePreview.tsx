"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./immersive.module.css";
export function ImmersivePreview() {
 const [active,setActive]=useState(false);
 const [angle,setAngle]=useState(18);
 const [shot,setShot]=useState(0);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 function reset(){if(timer.current)clearTimeout(timer.current);setShot(0)}
 function hit(){reset();setShot(1);timer.current=setTimeout(()=>setShot(2),1000)}
 return <section className={styles.panel} aria-labelledby="immersive-title">
 <div className={styles.copy}><p>SEADRIFT / IMMERSIVE LAB</p><h2 id="immersive-title">Break the rack.</h2><p>Explore our interactive billiards concept.</p><a href="/events">Explore events →</a></div>
 {!active?<button className={styles.button} onClick={()=>setActive(true)}>Open interactive preview</button>:<>
 <div className={styles.viewport}><div className={styles.table} style={{transform:`rotateX(48deg) rotateZ(${angle}deg)`}}>
 {Array.from({length:15},(_,i)=>{const row=Math.floor((Math.sqrt(8*i+1)-1)/2);const col=i-row*(row+1)/2;return <span key={i} className={styles.ball} style={{left:`${shot?48+Math.sin(i*2.4)*35:55+row*4}%`,top:`${shot?50+Math.cos(i*2.4)*36:50+(col-row/2)*7}%`,backgroundColor:["#f5d44a","#1381d1","#c83939","#8054c7","#e98332"][i%5]}}/>})}
 <span className={styles.ball} style={{left:shot?"49%":"22%",top:"50%",backgroundColor:"white"}}/></div></div>
 <div className={styles.controls}><button onClick={hit} disabled={shot===1}>Break rack</button><button onClick={reset}>Reset</button><button onClick={()=>{reset();setActive(false)}}>Close</button><label>Camera angle <input type="range" min="-35" max="35" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label></div>
 <p role="status">{shot===2?"Rack scattered. Reset to play again.":"Concept animation — no wagering."}</p></>}
 </section>
}
