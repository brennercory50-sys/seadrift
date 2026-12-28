"use client";
import {useId} from "react";
import {pizzaHasCheese,pizzaSauce,pizzaVisualIngredients,type DemoSelections} from "@/lib/content/demo-order";
import styles from "./demo-order.module.css";
const seed=(n:number)=>{const x=Math.sin(n*127.1+311.7)*43758.5453123;return x-Math.floor(x);};
function spots(label:string,count:number,radius=110){
 const h=[...label].reduce((n,c)=>n*31+c.charCodeAt(0),0)>>>0;
 return Array.from({length:count},(_,i)=>{
 const a=i*2.39996323+seed(h)*Math.PI*2,r=Math.sqrt((i+.6)/count)*radius;
 return {x:160+Math.cos(a)*r,y:160+Math.sin(a)*r,rot:seed(h+i)*360};
 });
}
function Ingredient({name}:{name:string}){
 switch(name){
 case "Pepperoni":return <><circle r="11" fill="#78301d" stroke="#ba4525" strokeWidth="1.5"/><circle cy="-1" r="9" fill="#bd4c2a"/><path d="M-6-4l3 1m6-2 2 3m-8 6 2 1m5-3 1 1" stroke="#f2bc7d" strokeWidth="1.5" strokeLinecap="round"/><path d="M-8 2Q-3 10 6 6" fill="none" stroke="#6a2615" strokeWidth="1.5"/></>;
 case "Mushrooms":return <><path d="M-12 1Q-13-13 0-13Q13-13 12 1L4 2 4 11H-4V2Z" fill="#aa7950" stroke="#633c24" strokeWidth="1.3"/><path d="M-10-1Q-10-11 0-11Q10-11 10-1Z" fill="#dfc4a0"/><path d="M-7 0L-2-5M-3 0L0-7M2 0L3-6M6 0L6-3" stroke="#937450" strokeWidth=".9"/><path d="M-3 2V9H3V2" fill="#e5c8a0"/></>;
 case "Olives":case "Black olives":return <><ellipse rx="8" ry="6.5" fill="#201813" stroke="#655247" strokeWidth="1.5"/><ellipse rx="3.4" ry="2.8" fill="#d0a05d"/><path d="M-5-3Q0-6 4-3" stroke="#a5987b" fill="none"/></>;
 case "Onions":return <><path d="M-10 5Q-9-11 5-10L8-6Q-3-8-6 7Z" fill="#b06c93" stroke="#754668"/><path d="M-7 4Q-5-8 5-8" fill="none" stroke="#f1cece" strokeWidth="2"/></>;
 case "Peppers":case "Banana pepper":case "Jalapeños":return <><path d="M-11-6Q-1-2 10-7L9-1Q0 5-10 1Z" fill={name==="Banana pepper"?"#d8b332":name==="Jalapeños"?"#477a24":"#4e873c"} stroke="#234921"/><path d="M-8-4Q1 0 8-5" fill="none" stroke="#c1d36a" strokeWidth="1.4"/></>;
 case "Spinach":return <><path d="M-10 7Q-11-13 12-9Q12 10-10 7Z" fill="#37652c" stroke="#254a20"/><path d="M-9 7L9-7M-3 1L-5-5M2-3L7 0" stroke="#83a352" fill="none"/></>;
 case "Tomatoes":return <><path d="M-10-4Q4-13 10-3L6 9-6 8Z" fill="#b33b24" stroke="#8d291a"/><path d="M-7-3L6-4 4 6-4 5Z" fill="#e77c43"/><path d="M0-4L-2 5" stroke="#f5be7a"/></>;
 case "Pineapple":return <><path d="M-9-7L9-5 7 8-8 7Z" fill="#e0ab39" stroke="#b17b23"/><path d="M-7-5L7-3 5 4-6 5Z" fill="#ffdb70"/><path d="M-4-4L-4 5M1-3L2 4M5-3L4 4" stroke="#d6a447"/></>;
 case "Bacon":return <><path d="M-10-8L-3-9 1-4 8-6 11 0 4 5-2 2-8 7-11 2Z" fill="#a84e29" stroke="#6d331d"/><path d="M-8-6L-2-7 2-2 8-4M-7 4L-1 0 4 2 8-1" fill="none" stroke="#edb37c" strokeWidth="2"/></>;
 case "Ham":return <><path d="M-10-7L6-9 11 3 3 9-10 5Z" fill="#d78875" stroke="#915541"/><path d="M-8-4Q0-7 7-5M-6 4L3 5" stroke="#f1b59a" fill="none"/></>;
 case "Chicken":return <><path d="M-10-5L-4-11 7-7 11 2 4 9-8 5Z" fill="#d1a16a" stroke="#795033"/><path d="M-7-4L1-7 7-3M-6 3L2 6" stroke="#f5d39e" strokeWidth="2"/><path d="M-4-7L-1-3M3-5L6-1" stroke="#87502b"/></>;
 case "Beef":case "Steak":return <><path d="M-9-4L-3-9 7-7 11 3 3 9-7 6Z" fill={name==="Steak"?"#79503a":"#8b5130"} stroke="#54301e"/><path d="M-6-3L1-6 7-3M-4 4L3 5" stroke="#b78a5a" fill="none"/></>;
 case "Feta cheese":return <><path d="M-8-4L-1-8 8-4 6 6-4 8Z" fill="#f1e1c2" stroke="#c0a17d"/><path d="M-5-3L0-5 5-2 3 3-4 5Z" fill="#fff4d9"/></>;
 case "Parmesan":return <path d="M-10-3L8-7 10 0-5 6Z" fill="#fff2b4" stroke="#d6bd76"/>;
 case "Extra cheese":return <><path d="M-11-3Q-3-9 4-6L12-1 7 5-3 7Z" fill="#ffe6a0" stroke="#ce9a45"/><path d="M-6-3L4-4" stroke="#fff6cb" strokeWidth="2"/></>;
 default:return null;
 }
}
export function PizzaPreview({itemId,selections}:{itemId:string;selections:DemoSelections}){
 const id=useId().replace(/:/g,""),layers=pizzaVisualIngredients(itemId,selections),cheese=pizzaHasCheese(itemId,selections);
 const sauce=pizzaSauce(itemId,selections),bbq=sauce==="bbq";
 return <section className={styles.pizzaStudio} aria-label="Live pizza builder">
 <div className={styles.pizzaStage}>
 <svg viewBox="0 0 320 320" role="img" aria-label={["Illustrated pizza",cheese?"cheese":"no cheese",sauce==="none"?"no sauce":sauce+" sauce",...layers].join(", ")} className={styles.pizzaSvg}>
 <defs>
 <radialGradient id={id+"crust"}><stop offset=".72" stopColor="#af6c32"/><stop offset=".84" stopColor="#eeb774"/><stop offset=".93" stopColor="#c5833d"/><stop offset="1" stopColor="#63321a"/></radialGradient>
 <radialGradient id={id+"cheese"} cx=".37" cy=".31"><stop stopColor="#fff1b6"/><stop offset=".68" stopColor="#eec86a"/><stop offset="1" stopColor="#c98030"/></radialGradient>
 <radialGradient id={id+"sauce"}><stop stopColor={bbq?"#85402b":"#c6512c"}/><stop offset="1" stopColor={bbq?"#572819":"#922b19"}/></radialGradient>
 <radialGradient id={id+"board"}><stop stopColor="#34302b"/><stop offset="1" stopColor="#151a1a"/></radialGradient>
 <clipPath id={id+"surface"}><circle cx="160" cy="160" r="125"/></clipPath>
 </defs>
 <circle cx="160" cy="164" r="155" fill="#0a0d0d"/>
 <circle cx="160" cy="160" r="154" fill={"url(#"+id+"board)"} stroke="#6b5845" strokeWidth="2"/>
 <circle cx="160" cy="165" r="141" fill="#50301d"/>
 <circle cx="160" cy="160" r="141" fill={"url(#"+id+"crust)"}/>
 {Array.from({length:96},(_,i)=>{const a=i*Math.PI*2/96,r=130+seed(i+12)*9;return <ellipse key={i} cx={160+Math.cos(a)*r} cy={160+Math.sin(a)*r} rx={1+seed(i+1)*3.6} ry={.6+seed(i+4)*1.7} fill={i%4===0?"#4d2817":"#b3783e"} opacity={.28+seed(i+9)*.45}/>;})}
 {sauce!=="none"&&<circle cx="160" cy="160" r="127" fill={"url(#"+id+"sauce)"}/>}
 {cheese&&<circle cx="160" cy="160" r="122" fill={"url(#"+id+"cheese)"}/>}
 <g clipPath={"url(#"+id+"surface)"}>
 {spots("baked surface",128,122).map((p,i)=><ellipse key={i} cx={p.x} cy={p.y} rx={1.2+seed(i+122)*4.7} ry={.7+seed(i+129)*2.7} fill={cheese?(i%3===0?"#b36927":"#ffedb1"):sauce==="none"?"#ab753e":"#8f2f20"} opacity={.19+seed(i+123)*.46}/>)}
 {layers.map(name=><g key={name} data-pizza-layer={name} className={styles.pizzaLayer}>
 {spots(name,["Parmesan","Extra cheese","Feta cheese"].includes(name)?22:name==="Pepperoni"?15:12).map((p,i)=><g key={i} transform={"translate("+p.x+" "+p.y+") rotate("+p.rot+")"}><ellipse cy="2" rx="9" ry="7" fill="#351b10" opacity=".24"/><Ingredient name={name}/></g>)}
 </g>)}
 </g></svg><span className={styles.pizzaTag}>LIVE BUILD · ILLUSTRATION</span>
 </div>
 <div className={styles.pizzaReadout}><b>Watch your pizza come together.</b><span>{layers.length?layers.join(" · "):cheese?"Cheese":sauce==="none"?"Crust":"Sauce base"}{!cheese&&" · No cheese"}{sauce==="none"&&" · No sauce"}</span><small>Visual guide only; actual preparation may vary.</small></div>
 </section>;
}
