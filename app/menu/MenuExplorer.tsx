"use client";

import { useState } from "react";
import Link from "next/link";
import { CoastalIcon, type CoastalIconName } from "@/components/broadcast/CoastalIcon";
import { AddToCart } from "@/components/AddToCart";
import { useSiteData } from "@/components/SiteData";
import { DemoFoodOrder, DemoCustomize } from "./DemoFoodOrder";
import { filterMenuSections } from "@/lib/content/menu-filter";
import { formatItemPrice, formatPrice } from "@/lib/menu";
import type { MenuItemDoc, MenuSectionDoc } from "@/lib/content/types";
import styles from "./page.module.css";

const CATEGORY_ICONS: Record<string, CoastalIconName> = { starters: "plate", burgers: "food", salads: "salad", pizza: "pizza", soup: "soup", desserts: "dessert" };
const categoryIcon = (id: string): CoastalIconName => CATEGORY_ICONS[id] ?? "food";

const WING_FLAVORS = ["Mild", "Medium", "Hot", "Suicide", "Lemon Pepper", "Cajun", "Teriyaki", "BBQ", "Garlic Parm"];
const FAVORITES = ["touchdown-wings", "swiss-burger", "seadrift-sampler", "gator-bites"];

function MenuItemRow({ item, section }: { item: MenuItemDoc; section: string }) {
  const { previewOnly } = useSiteData();
  return (
    <article className={`${styles.item} ${item.soldOut ? styles.itemOut : ""}`}>
      <div className={styles.itemCopy}>
        <h3>{item.name}</h3>
        {item.hot && !item.soldOut && <span className={styles.popular}>Popular</span>}
        {item.desc && <p>{item.desc}</p>}
        {item.addLabel && item.addPriceCents !== undefined && (
          <p className={styles.add}>{item.addLabel} <b>{formatPrice(item.addPriceCents)}</b></p>
        )}
      </div>
      <div className={styles.itemAction}>
        <span className={styles.price}>{formatItemPrice(item)}</span>
        {item.soldOut ? <span className={styles.outTag}>Sold out</span> : (previewOnly ? <DemoCustomize item={item} section={section} /> : <AddToCart itemId={item.id} name={item.name} />)}
      </div>
    </article>
  );
}

export function MenuExplorer({sections}: {sections: MenuSectionDoc[]}) {
  const {previewOnly}=useSiteData();
  return previewOnly ? <DemoFoodOrder><MenuExplorerContent sections={sections}/></DemoFoodOrder> : <MenuExplorerContent sections={sections}/>;
}
function MenuExplorerContent({ sections }: { sections: MenuSectionDoc[] }) {
  const {previewOnly}=useSiteData();
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [popularOnly, setPopularOnly] = useState(false);
  const all = sections.flatMap((section) => section.items);
  const favorites = FAVORITES.map((id) => all.find((item) => item.id === id)).filter((item): item is MenuItemDoc => !!item && !item.soldOut);
  const term = query.trim().toLowerCase();
  const visible = filterMenuSections(sections, {query, category, availableOnly, popularOnly});
  const count = visible.reduce((sum, section) => sum + section.items.length, 0);

  function choose(id: string) {
    setCategory(id);
  }

  return (
    <>
      <nav className={styles.jump} aria-label="Menu categories">
        <div className={`wrap ${styles.categoryRail}`}>
          <button type="button" aria-pressed={category === "all"} onClick={() => choose("all")}><CoastalIcon name="food" />All menu</button>
          {sections.map((section) => (
            <button key={section.id} type="button" aria-pressed={category === section.id} onClick={() => choose(section.id)}><CoastalIcon name={categoryIcon(section.id)} />{section.title}</button>
          ))}
          <Link className={styles.categoryLink} href="/drinks"><CoastalIcon name="drinks" />Drinks ↗</Link>
        </div>
      </nav>

      <div className={`wrap ${styles.explorer}`}>
        <div className={styles.search}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
          <input type="search" aria-label="Search the food menu" placeholder="What are you craving?" value={query} onChange={(event) => setQuery(event.target.value)} />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear menu search">Clear</button>}
        </div>
        <div className={styles.filterBar} aria-label="Menu filters">
          <label><input type="checkbox" checked={availableOnly} onChange={e => setAvailableOnly(e.target.checked)} /> In stock</label>
          <label><input type="checkbox" checked={popularOnly} onChange={e => setPopularOnly(e.target.checked)} /> Popular picks</label>
          {(term || category !== "all" || availableOnly || popularOnly) && <button type="button" onClick={() => {setCategory("all");setQuery("");setAvailableOnly(false);setPopularOnly(false);}}>Reset filters</button>}
        </div>
        {(term || category !== "all" || availableOnly || popularOnly) && <p className={styles.results} role="status">{count} menu {count === 1 ? "item" : "items"}</p>}

        {!term && category === "all" && !availableOnly && !popularOnly && favorites.length > 0 && (
          <section className={styles.favorites} aria-labelledby="favorites-title">
            <div className={styles.sectionHeading}>
              <div><p className={styles.eyebrow}>The crowd picks</p><h2 id="favorites-title">Fan <em>favorites.</em></h2></div>
              <a href="#full-menu">Full menu ↓</a>
            </div>
            <div className={styles.favoriteGrid}>
              {favorites.map((item, index) => (
                <article key={item.id} className={styles.favoriteCard}>
                  <div className={styles.favoriteArt} aria-hidden="true"><span>0{index + 1}</span><svg viewBox="0 0 160 60"><path d="M-5 35Q35 2 75 35T165 35M-5 48Q35 15 75 48T165 48" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg></div>
                  <div className={styles.favoriteBody}>
                    <h3>{item.name}</h3>
                    {item.desc && <p>{item.desc}</p>}
                    <div className={styles.favoriteBottom}><b className={styles.price}>{formatItemPrice(item)}</b>{previewOnly ? <DemoCustomize item={item} section={sections.find(s=>s.items.some(i=>i.id===item.id))?.id ?? ""}/> : <AddToCart itemId={item.id} name={item.name} />}</div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <div id="full-menu" className={styles.fullMenu}>
          {!visible.length && <div className={styles.empty}><h2>No matching dishes</h2><p>Try a different search or browse the full menu.</p><button type="button" onClick={() => { setQuery(""); setCategory("all"); setAvailableOnly(false); setPopularOnly(false); }}>Show all dishes</button></div>}
          {visible.map((section) => (
            <section className={styles.msec} id={section.id} key={section.id}>
              <div className={styles.msecHead}>
                <p className={styles.eyebrow}>From the kitchen</p>
                <h2>{section.title}</h2>
                <CoastalIcon name={categoryIcon(section.id)} />
                {section.blurb && <p>{section.blurb}</p>}
              </div>
              {section.id === "starters" && section.items.some((item) => item.id === "touchdown-wings") && (
                <details className={styles.flavors}><summary>Touchdown wing flavors</summary><ul>{WING_FLAVORS.map((flavor) => <li key={flavor}>{flavor}</li>)}</ul></details>
              )}
              <div className={styles.items}>{section.items.map((item) => <MenuItemRow item={item} section={section.id} key={item.id} />)}</div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
