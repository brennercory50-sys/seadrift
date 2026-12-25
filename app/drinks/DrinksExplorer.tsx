"use client";

import { useState } from "react";
import { filterMenuSections } from "@/lib/content/menu-filter";
import type { MenuSectionDoc } from "@/lib/content/types";
import { formatDrinkPrice } from "@/lib/drinks";
import styles from "./page.module.css";

export function DrinksExplorer({ sections }: { sections: MenuSectionDoc[] }) {
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("all");
  const [availableOnly,setAvailableOnly] = useState(false);
  const visible = filterMenuSections(sections,{query,category,availableOnly});
  const count = visible.reduce((sum,s) => sum+s.items.length,0);
  function reset(){setQuery("");setCategory("all");setAvailableOnly(false);}
  return <>
    <div className={`wrap ${styles.drinkFilters}`}>
      <label>Find a drink<input type="search" value={query} placeholder="Beer, cocktail, brand…" onChange={e=>setQuery(e.target.value)}/></label>
      <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">All drinks</option>{sections.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
      <label className={styles.available}><input type="checkbox" checked={availableOnly} onChange={e=>setAvailableOnly(e.target.checked)}/> Available now</label>
      <button type="button" onClick={reset}>Reset filters</button>
      <p className={styles.filterCount} role="status">{count} matching {count===1?"drink":"drinks"}</p>
    </div>
    {!count && <div className={`wrap ${styles.filterCount}`}><h2>No matching drinks</h2><p>Try a different search or reset the filters.</p></div>}
        {visible.map((section) => (
          <section className={styles.dsec} id={section.id} key={section.id}>
            <div className="wrap">
              <div className={styles.dsecHead}>
                <h2>{section.title}</h2>
                {section.blurb && <p>{section.blurb}</p>}
              </div>
              <div className={styles.items}>
                {section.items.map((item) => (
                  <div
                    className={`${styles.item}${item.hot && !item.soldOut ? ` ${styles.itemHot}` : ""}${item.soldOut ? ` ${styles.itemOut}` : ""}`}
                    key={item.id}
                  >
                    <div className={styles.top}>
                      <h3>{item.name}</h3>
                      <span className={styles.dots} />
                      <span className={styles.price}>
                        {formatDrinkPrice(item.priceCents)}
                      </span>
                    </div>
                    {item.desc && <p>{item.desc}</p>}
                    {item.soldOut && <span className={styles.outTag}>Out right now</span>}
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))}


  </>;
}
