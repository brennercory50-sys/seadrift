import styles from "@/components/admin/admin.module.css";
import { ActionForm, QuickAction } from "@/components/admin/ui";
import { shortDateLabel } from "@/lib/content/time";
import type { DatedSpecial } from "@/lib/content/types";
import { requireUser } from "@/lib/server/auth";
import { getSpecials, today, getHours } from "@/lib/server/content";
import { addSpecial, deleteSpecial, updateSpecial } from "../../actions";

function Fields({ special }: { special?: DatedSpecial }) {
  const day = today();
  return (
    <>
      <div className={styles.grid2}>
        <label className={styles.field}>
          <span>Name</span>
          <input name="title" defaultValue={special?.title ?? ""} required maxLength={80} placeholder="e.g. Prime rib dinner" />
        </label>
        <label className={styles.field}>
          <span>Price (optional)</span>
          <input name="price" defaultValue={special?.price ?? ""} maxLength={20} placeholder="e.g. $24.95" />
        </label>
      </div>
      <label className={styles.field}>
        <span>Details (optional)</span>
        <input name="detail" defaultValue={special?.detail ?? ""} maxLength={200} placeholder="e.g. With mashed potatoes and green beans" />
      </label>
      <div className={styles.grid3}>
        <label className={styles.field}>
          <span>Food or drink</span>
          <select name="kind" defaultValue={special?.kind ?? "food"}>
            <option value="food">Food</option>
            <option value="drink">Drink</option>
          </select>
        </label>
        <label className={styles.field}>
          <span>From</span>
          <input type="date" name="startDate" defaultValue={special?.startDate ?? day} required />
        </label>
        <label className={styles.field}>
          <span>Through</span>
          <input type="date" name="endDate" defaultValue={special?.endDate ?? day} />
          <small>Same day for a one-day special.</small>
        </label>
      </div>
    </>
  );
}

export default async function SpecialsPage() {
  await requireUser();
  const day = today();
  const all = getSpecials();
  const closedToday = getHours().closures.some(c=>c.date===day && c.closed);
  const current = all.filter((s) => s.endDate >= day).sort((a,b)=>a.startDate.localeCompare(b.startDate));
  const past = all.filter((s) => s.endDate < day).slice(-10).reverse();

  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Specials</h1>
          <p className={styles.lede}>
            Specials for set dates, like a holiday menu or a week-long deal. They show on the homepage on those days
            and disappear by themselves afterwards. Weekly specials (Taco Tuesday, Fish Friday) live in the Weekly
            schedule; one-night specials can go in Tonight at Seadrift.
          </p>
        </div>
      </div>

      {closedToday && <p className={styles.notice}>Today is marked closed. Daily offers are hidden from public menus for today.</p>}
      <section className={styles.card}>
        <h2>Add a special</h2>
        <ActionForm action={addSpecial} submit="Add special" resetOnSuccess>
          <Fields />
        </ActionForm>
      </section>

      <section className={styles.card}>
        <h2>Running and coming up</h2>
        {current.length === 0 ? (
          <p className={styles.empty}>No dated specials right now.</p>
        ) : (
          <ul className={styles.list}>
            {current.map((special) => (
              <li key={special.id}>
                <details className={styles.item}>
                  <summary>
                    <span className={styles.itemTitle}>
                      <b>{special.title}</b>
                      <small>
                        {shortDateLabel(special.startDate)}
                        {special.endDate !== special.startDate && ` – ${shortDateLabel(special.endDate)}`}
                        {special.price && ` · ${special.price}`}
                      </small>
                    </span>
                    <span className={styles.tag}>{special.startDate > day ? "Scheduled" : closedToday ? "Paused today" : "On today"}</span>
                  </summary>
                  <div className={styles.itemBody}>
                    <ActionForm action={updateSpecial}>
                      <input type="hidden" name="id" value={special.id} />
                      <Fields special={special} />
                    </ActionForm>
                    <div style={{ marginTop: 12 }}>
                      <QuickAction action={deleteSpecial} fields={{ id: special.id }} label="Remove" tone="danger" confirm={`Remove ${special.title}?`} />
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>

      {past.length > 0 && (
        <section className={styles.card}>
          <h2>Recently ended</h2>
          <p className={styles.hint}>Already off the website. Kept here for reference.</p>
          <p>{past.map((s) => `${s.title} (${shortDateLabel(s.endDate)})`).join(" · ")}</p>
        </section>
      )}
    </>
  );
}
