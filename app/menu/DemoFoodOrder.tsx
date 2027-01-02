"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { MenuItemDoc } from "@/lib/content/types";
import { demoGroups, demoUnitCents, type DemoSelections } from "@/lib/content/demo-order";
import { formatPrice } from "@/lib/menu";
import styles from "./demo-order.module.css";
import {PizzaPreview} from "./PizzaPreview";

type Line = { id: number; item: MenuItemDoc; section: string; selections: DemoSelections; note: string; qty: number };
type View = "cart" | "customize" | null;
const Context = createContext<((item: MenuItemDoc, section: string)=>void) | null>(null);
export function DemoCustomize({item,section}: {item: MenuItemDoc;section: string}) {
  const customize=useContext(Context);
  if(!customize || item.soldOut || item.hidden) return null;
  return <button className={styles.customize} type="button" aria-label={`${section==="pizza"?"Build / customize":"Customize +"} ${item.name}`} onClick={()=>customize(item,section)}>{section==="pizza"?"Build / customize":"Customize +"} </button>;
}
export function DemoFoodOrder({children}: {children: ReactNode}) {
  const [lines,setLines]=useState<Line[]>([]);
  const [view,setView]=useState<View>(null);
  const [draft,setDraft]=useState<Line|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const next=useRef(1);
  useEffect(()=>{
    const el=dialog.current;
    if(!el)return;
    if(view && !el.open) el.showModal();
    else if(!view && el.open) el.close();
  },[view]);
  function customize(item:MenuItemDoc,section:string){
    if(item.soldOut || item.hidden)return;
    setDraft({id:next.current++,item,section,selections:{},note:"",qty:1});
    setView("customize");
  }
  const count=lines.reduce((s,l)=>s+l.qty,0);
  const subtotal=lines.reduce((s,l)=>s+demoUnitCents(l.item,l.section,l.selections)*l.qty,0);
  const groups=draft?demoGroups(draft.item,draft.section):[];
  function save(){
    if(!draft)return;
    setLines(prev=>prev.some(l=>l.id===draft.id)?prev.map(l=>l.id===draft.id?draft:l):[...prev,draft]);
    setView("cart");
  }
  function toggle(id:string,label:string,single:boolean){
    setDraft(prev=>{
      if(!prev)return prev;
      const current=prev.selections[id]??[];
      const value=single?(current.includes(label)?[]:[label]):current.includes(label)?current.filter(v=>v!==label):[...current,label];
      return {...prev,selections:{...prev.selections,[id]:value}};
    });
  }
  return <Context.Provider value={customize}>
    <aside className={styles.notice} role="note"><strong>Interactive ordering preview</strong><span>Customize a meal and build your demo cart. Nothing is sent to SeaDrift; no checkout or payment.</span></aside>
    {children}
    <button type="button" className={styles.cartFloat} onClick={()=>setView("cart")} aria-label={`Demo cart, ${count} items`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M2 3h3l3 12h12l2-9H6M9 20h.01M19 20h.01" strokeLinecap="round" strokeLinejoin="round"/></svg>
      <span>Demo cart ({count})</span><strong>{formatPrice(subtotal)}</strong>
    </button>
    <dialog ref={dialog} className={`${styles.dialog} ${view==="customize"&&draft?.section==="pizza"?styles.pizzaDialog:""}`} aria-label={view==="customize"&&draft?`Customize ${draft.item.name}`:"Demo cart"} onCancel={e=>{e.preventDefault();setView(null);}} onClose={()=>setView(null)}>
      <header className={styles.header}><div><span>SEADRIFT · DEMO ONLY</span><h2>{view==="customize"&&draft?draft.item.name:"Your demo cart"}</h2></div><button type="button" className={styles.close} aria-label="Close demo cart or customization" onClick={()=>setView(null)}>×</button></header>
      {view==="customize"&&draft ? <>
        <div className={`${styles.body} ${draft.section==="pizza"?styles.pizzaBody:""}`}>
          {draft.section==="pizza" && <PizzaPreview itemId={draft.item.id} selections={draft.selections}/>}
          <div className={styles.draftControls}>
          {draft.item.desc && <p className={styles.desc}>{draft.item.desc}</p>}
          <p className={styles.price}>Base {formatPrice(draft.item.priceCents)}{draft.item.variablePrice?" · starting price":""}</p>
          {groups.map(g=><fieldset key={g.id} className={styles.group}><legend>{g.label}</legend><div className={styles.choices}>{g.options.map(o=><label key={o.label} className={styles.choice}><input type="checkbox" checked={(draft.selections[g.id]??[]).includes(o.label)} onChange={()=>toggle(g.id,o.label,!!g.single)}/><span>{o.label}</span>{o.cents>0&&<b>+{formatPrice(o.cents)}</b>}</label>)}</div>{g.single&&<small>Select up to one.</small>}</fieldset>)}
          <label className={styles.note}>Special instructions (optional)
            <textarea rows={2} maxLength={140} value={draft.note} onChange={e=>setDraft({...draft,note:e.target.value})} placeholder="Extra sauce, no onions, other requests…"/>
          </label><p className={styles.hint}>Other requests and prices require venue confirmation. This is not an allergy-safety or order guarantee.</p>
          <label className={styles.quantity}>Quantity <select aria-label="Quantity" value={draft.qty} onChange={e=>setDraft({...draft,qty:Number(e.target.value)})}>{Array.from({length:20},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label>
          </div>
        </div>
        <footer className={styles.footer}><button type="button" className={styles.primary} onClick={save}>{lines.some(l=>l.id===draft.id)?"Save changes":"Add to demo cart"} · {formatPrice(demoUnitCents(draft.item,draft.section,draft.selections)*draft.qty)}</button></footer>
      </>:<>
        <div className={styles.body}>{lines.length===0?<p>Your demo cart is empty. Pick a dish to get started.</p>:lines.map(line=><article key={line.id} className={styles.line}>
          <div className={styles.lineHead}><h3>{line.qty} × {line.item.name}</h3><strong>{formatPrice(demoUnitCents(line.item,line.section,line.selections)*line.qty)}</strong></div>
          {demoGroups(line.item,line.section).map(g=>{const selected=line.selections[g.id]??[];return selected.length?<p key={g.id}>{g.label}: {selected.join(", ")}</p>:null;})}
          {line.note&&<p>Instructions: {line.note}</p>}
          <div className={styles.actions}><button type="button" onClick={()=>{setDraft({...line});setView("customize");}}>Edit customization</button><button type="button" onClick={()=>setLines(prev=>prev.filter(l=>l.id!==line.id))}>Remove</button></div>
        </article>)}</div>
        <footer className={styles.footer}><div className={styles.total}><span>Estimated subtotal</span><strong>{formatPrice(subtotal)}</strong></div><p>Illustrative subtotal only. Tax and other charges not included. No real order will be placed. Cart resets on reload.</p><button type="button" className={styles.primary} onClick={()=>setView(null)}>Continue browsing</button>{lines.length>0&&<button type="button" className={styles.clear} onClick={()=>setLines([])}>Clear demo cart</button>}</footer>
      </>}
    </dialog>
  </Context.Provider>;
}
