"use client";

import { useState } from "react";
import styles from "./admin.module.css";
import { ActionForm, QuickAction } from "./ui";
import { centsToInput } from "@/lib/admin/form";
import type { MenuItemDoc, MenuSectionDoc } from "@/lib/content/types";
import {
  addMenuItem,
  addMenuSection,
  deleteMenuItem,
  deleteMenuSection,
  moveMenuItem,
  moveMenuSection,
  saveMenuItem,
  saveMenuSection,
  toggleSoldOut,
} from "@/app/admin/actions";

type Kind = "menu" | "drinks";

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

function ItemRow({ item, kind, first, last }: { item: MenuItemDoc; kind: Kind; first: boolean; last: boolean }) {
  return (
    <li className={styles.menuRow}>
      <span className={styles.itemTitle}>
        <b>
          {item.name} <span style={{ fontWeight: 500 }}>{money(item.priceCents)}</span>
        </b>
        <span className={styles.row} style={{ gap: 6 }}>
          {item.hot && <span className={styles.tag}>Popular</span>}
          {item.soldOut && (
            <span className={styles.tag} data-tone="out">
              Sold out
            </span>
          )}
          {item.hidden && (
            <span className={styles.tag} data-tone="off">
              Hidden
            </span>
          )}
        </span>
      </span>
      <div className={styles.menuRowActions}>
        <QuickAction
          action={toggleSoldOut}
          fields={{ id: item.id, kind }}
          label={item.soldOut ? "Back on" : "Sold out"}
          on={item.soldOut}
        />
        <details className={`${styles.item} ${styles.menuItemEdit}`} style={{ border: 0 }}>
          <summary style={{ padding: "6px 0" }}>
            <span className={styles.sr}>{item.name}</span>
          </summary>
          <div className={styles.itemBody} style={{ padding: "12px 0 0" }}>
            <ActionForm action={saveMenuItem} submit="Save item">
              <input type="hidden" name="id" value={item.id} />
              <input type="hidden" name="kind" value={kind} />
              <div className={styles.grid2}>
                <label className={styles.field}>
                  <span>Name</span>
                  <input name="name" defaultValue={item.name} required maxLength={80} />
                </label>
                <label className={styles.field}>
                  <span>Price</span>
                  <input name="price" defaultValue={centsToInput(item.priceCents)} required inputMode="decimal" />
                </label>
              </div>
              <label className={styles.field}>
                <span>Description</span>
                <textarea name="desc" defaultValue={item.desc ?? ""} maxLength={300} />
              </label>
              {kind === "menu" && (
                <div className={styles.grid2}>
                  <label className={styles.field}>
                    <span>Add-on (optional)</span>
                    <input name="addLabel" defaultValue={item.addLabel ?? ""} maxLength={60} placeholder="e.g. Add grilled cheese" />
                  </label>
                  <label className={styles.field}>
                    <span>Add-on price</span>
                    <input name="addPrice" defaultValue={centsToInput(item.addPriceCents)} inputMode="decimal" />
                  </label>
                </div>
              )}
              <div className={styles.row} style={{ gap: 18 }}>
                <label className={styles.check}>
                  <input type="checkbox" name="hot" defaultChecked={item.hot} /> Popular
                </label>
                <label className={styles.check}>
                  <input type="checkbox" name="soldOut" defaultChecked={item.soldOut} /> Sold out
                </label>
                <label className={styles.check}>
                  <input type="checkbox" name="hidden" defaultChecked={item.hidden} /> Hide from the website
                </label>
                {kind === "menu" && (
                  <label className={styles.check}>
                    <input type="checkbox" name="variablePrice" defaultChecked={item.variablePrice} /> &quot;From&quot; price
                  </label>
                )}
              </div>
            </ActionForm>
            <div className={styles.row} style={{ marginTop: 12 }}>
              {!first && <QuickAction action={moveMenuItem} fields={{ id: item.id, kind, dir: "up" }} label="Move up" />}
              {!last && <QuickAction action={moveMenuItem} fields={{ id: item.id, kind, dir: "down" }} label="Move down" />}
              <QuickAction
                action={deleteMenuItem}
                fields={{ id: item.id, kind }}
                label="Delete item"
                tone="danger"
                confirm={`Delete ${item.name} from the menu? To bring it back later, use "Hide" instead.`}
              />
            </div>
          </div>
        </details>
      </div>
    </li>
  );
}

function Section({ section, kind, first, last }: { section: MenuSectionDoc; kind: Kind; first: boolean; last: boolean }) {
  const out = section.items.filter((i) => i.soldOut).length;
  return (
    <details className={styles.item}>
      <summary>
        <span className={styles.itemTitle}>
          <b>{section.title}</b>
          <small>
            {section.items.length} item{section.items.length === 1 ? "" : "s"}
            {out > 0 && ` · ${out} sold out`}
            {section.hidden && " · hidden"}
          </small>
        </span>
      </summary>
      <div className={styles.itemBody}>
        <ul className={styles.list} style={{ gap: 0 }}>
          {section.items.map((item, index) => (
            <ItemRow key={item.id} item={item} kind={kind} first={index === 0} last={index === section.items.length - 1} />
          ))}
        </ul>
        {section.items.length === 0 && <p className={styles.empty}>No items yet.</p>}

        <details className={styles.item} style={{ marginTop: 14 }}>
          <summary>
            <b>+ Add an item to {section.title}</b>
          </summary>
          <div className={styles.itemBody}>
            <ActionForm action={addMenuItem} submit="Add item" resetOnSuccess>
              <input type="hidden" name="kind" value={kind} />
              <input type="hidden" name="section" value={section.id} />
              <div className={styles.grid2}>
                <label className={styles.field}>
                  <span>Name</span>
                  <input name="name" required maxLength={80} />
                </label>
                <label className={styles.field}>
                  <span>Price</span>
                  <input name="price" required inputMode="decimal" placeholder="12.95" />
                </label>
              </div>
              <label className={styles.field}>
                <span>Description</span>
                <textarea name="desc" maxLength={300} />
              </label>
              <label className={styles.check}>
                <input type="checkbox" name="hot" /> Popular
              </label>
            </ActionForm>
          </div>
        </details>

        <details className={styles.item} style={{ marginTop: 10 }}>
          <summary>
            <b>Section settings</b>
          </summary>
          <div className={styles.itemBody}>
            <ActionForm action={saveMenuSection} submit="Save section">
              <input type="hidden" name="kind" value={kind} />
              <input type="hidden" name="id" value={section.id} />
              <label className={styles.field}>
                <span>Section name</span>
                <input name="title" defaultValue={section.title} required maxLength={60} />
              </label>
              <label className={styles.field}>
                <span>Short description</span>
                <input name="blurb" defaultValue={section.blurb ?? ""} maxLength={200} />
              </label>
              <label className={styles.check}>
                <input type="checkbox" name="hidden" defaultChecked={section.hidden} /> Hide this whole section from the website
              </label>
            </ActionForm>
            <div className={styles.row} style={{ marginTop: 12 }}>
              {!first && <QuickAction action={moveMenuSection} fields={{ id: section.id, kind, dir: "up" }} label="Move section up" />}
              {!last && <QuickAction action={moveMenuSection} fields={{ id: section.id, kind, dir: "down" }} label="Move section down" />}
              <QuickAction
                action={deleteMenuSection}
                fields={{ id: section.id, kind }}
                label="Delete section"
                tone="danger"
                confirm={`Delete the ${section.title} section?`}
              />
            </div>
          </div>
        </details>
      </div>
    </details>
  );
}

export function MenuEditor({ kind, sections }: { kind: Kind; sections: MenuSectionDoc[] }) {
  const [query,setQuery] = useState("");
  const [status,setStatus] = useState<"all"|"soldOut"|"hidden">("all");
  const searching = query.trim().length > 0 || status !== "all";
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = sections.flatMap(section => section.items.filter(item =>
    words.every(word => [item.name,item.desc ?? "",section.title].join(" ").toLowerCase().includes(word)) &&
    (status === "all" || (status === "soldOut" ? item.soldOut : item.hidden || section.hidden))
  ).map(item => ({item,section})));
  return (
    <>
      <section className={styles.card}>
        <h2>Find menu items</h2>
        <div className={styles.grid2}>
          <label className={styles.field}><span>Search items</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name, category or description" /></label>
          <label className={styles.field}><span>Item status</span><select value={status} onChange={e=>setStatus(e.target.value as typeof status)}><option value="all">All items</option><option value="soldOut">Sold out</option><option value="hidden">Hidden</option></select></label>
        </div>
        <div className={styles.row}><span role="status">{matches.length} matching item{matches.length===1?"":"s"}</span>{searching && <button type="button" className={styles.btnGhost} onClick={()=>{setQuery("");setStatus("all");}}>Reset search</button>}</div>
        {searching && <div className={styles.searchResults}>
          {matches.length===0 && <p className={styles.empty}>No matching items.</p>}
          {matches.map(({item,section})=><div className={styles.searchResult} key={section.id+":"+item.id}>
            <span><b>{item.name}</b><small>{section.title} · {money(item.priceCents)}{section.hidden||item.hidden?" · Hidden":""}</small></span>
            <QuickAction action={toggleSoldOut} fields={{id:item.id,kind}} label={item.soldOut?"Back on":"Sold out"} on={item.soldOut}/>
          </div>)}
          <p className={styles.hint}>Use the full sections below to change prices, descriptions, or item order.</p>
        </div>}
      </section>
      <ul className={styles.list}>
        {sections.map((section, index) => (
          <li key={section.id}>
            <Section section={section} kind={kind} first={index === 0} last={index === sections.length - 1} />
          </li>
        ))}
      </ul>
      <section className={styles.card} style={{ marginTop: 18 }}>
        <h2>Add a section</h2>
        <ActionForm action={addMenuSection} submit="Add section" resetOnSuccess>
          <input type="hidden" name="kind" value={kind} />
          <div className={styles.grid2}>
            <label className={styles.field}>
              <span>Section name</span>
              <input name="title" required maxLength={60} placeholder={kind === "menu" ? "e.g. Kids" : "e.g. Frozen drinks"} />
            </label>
            <label className={styles.field}>
              <span>Short description (optional)</span>
              <input name="blurb" maxLength={200} />
            </label>
          </div>
        </ActionForm>
      </section>
    </>
  );
}
