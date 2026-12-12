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
      <span className={styles.row}>
        <QuickAction
          action={toggleSoldOut}
          fields={{ id: item.id, kind }}
          label={item.soldOut ? "Back on" : "Sold out"}
          on={item.soldOut}
        />
        <details className={styles.item} style={{ border: 0 }}>
          <summary style={{ padding: "6px 0" }}>
            <span className={styles.sr}>{item.name}</span>
          </summary>
          <div className={styles.itemBody} style={{ padding: "12px 0 0", minWidth: "min(560px, 80vw)" }}>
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
      </span>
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
  return (
    <>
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
