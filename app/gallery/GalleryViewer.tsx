"use client";

import { useRef,useState } from "react";
import type { Photo } from "@/lib/content/types";
import pages from "@/components/broadcast/pages.module.css";

export function GalleryViewer({photos}:{photos:Photo[]}) {
  const [active,setActive] = useState(0);
  const dialog=useRef<HTMLDialogElement>(null);
  const opener=useRef<HTMLButtonElement|null>(null);
  const photo=photos[active] ?? photos[0];
  function move(delta:number){setActive(i=>(i+delta+photos.length)%photos.length);}
  if(!photo) return null;
  return <>
    <ul className={pages.gallery}>
      {photos.map((item,i)=><li key={item.id}><figure>
        <button type="button" className={pages.galleryOpen} aria-label={`View photo ＋ ${item.alt||"photo"}`} onClick={e=>{opener.current=e.currentTarget;setActive(i);dialog.current?.showModal();}}>
          {/* eslint-disable-next-line @next/next/no-img-element -- existing optimized and owner-resized assets */}
          <img src={item.url} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async"/>
          <span aria-hidden="true">View photo ＋</span>
        </button>
        {item.caption && <figcaption>{item.caption}</figcaption>}
      </figure></li>)}
    </ul>
    <dialog ref={dialog} aria-label="SeaDrift photo viewer" className={pages.photoDialog} onClose={()=>opener.current?.focus()} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}} onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();move(e.key==="ArrowRight"?1:-1);}}}>
      <div className={pages.photoToolbar}><span aria-live="polite">{active+1} / {photos.length}</span><button type="button" onClick={()=>dialog.current?.close()}>Close photo</button></div>
      {/* eslint-disable-next-line @next/next/no-img-element -- original authorized gallery asset */}
      <img src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} />
      <p>{photo.caption||photo.alt}</p>
      <div className={pages.photoToolbar}><button type="button" onClick={()=>move(-1)} disabled={photos.length<2}>Previous photo</button><button type="button" onClick={()=>move(1)} disabled={photos.length<2}>Next photo</button></div>
    </dialog>
  </>;
}
