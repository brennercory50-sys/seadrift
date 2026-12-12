import styles from "@/components/admin/admin.module.css";
import { ActionForm, QuickAction } from "@/components/admin/ui";
import { dateLabel } from "@/lib/content/time";
import { requireUser } from "@/lib/server/auth";
import { getHours, today } from "@/lib/server/content";
import { addClosure, deleteClosure, saveHours } from "../../actions";

export default async function HoursPage() {
  await requireUser("owner");
  const hours = getHours();
  const day = today();
  const closures = hours.closures.filter((c) => c.date >= day);

  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Hours &amp; happy hour</h1>
          <p className={styles.lede}>
            These times run the &quot;Open now&quot; sign, the homepage timeline and countdown, and the hours Google
            shows. Times after midnight (like 2:00 AM close) count as the same night.
          </p>
        </div>
      </div>

      <section className={styles.card}>
        <h2>Every day</h2>
        <ActionForm action={saveHours}>
          <div className={styles.grid3}>
            <label className={styles.field}>
              <span>Opens</span>
              <input type="time" name="opens" defaultValue={hours.opens} required />
            </label>
            <label className={styles.field}>
              <span>Full menu until</span>
              <input type="time" name="kitchenCloses" defaultValue={hours.kitchenCloses} required />
              <small>Fried food only after this.</small>
            </label>
            <label className={styles.field}>
              <span>Closes</span>
              <input type="time" name="closes" defaultValue={hours.closes} required />
            </label>
          </div>
          <h3 style={{ marginTop: 8 }}>Happy hour</h3>
          <div className={styles.grid3}>
            <label className={styles.field}>
              <span>Ends</span>
              <input type="time" name="hhEnds" defaultValue={hours.happyHour.ends} required />
              <small>Starts when the bar opens.</small>
            </label>
            <label className={styles.field}>
              <span>Happy hour draft price</span>
              <input name="draftPrice" defaultValue={hours.happyHour.draftPrice} maxLength={10} />
            </label>
            <label className={styles.field}>
              <span>Regular draft price</span>
              <input name="draftRegular" defaultValue={hours.happyHour.draftRegular} maxLength={10} />
            </label>
          </div>
          <label className={styles.field}>
            <span>Deal, in a few words</span>
            <input name="hhDeal" defaultValue={hours.happyHour.deal} maxLength={40} />
            <small>Shown on the ticker and timeline, e.g. &quot;$5 drafts&quot;.</small>
          </label>
          <label className={styles.check}>
            <input type="checkbox" name="hhSunday" defaultChecked={hours.happyHour.allDaySunday} />
            Happy hour all day on Sundays
          </label>
        </ActionForm>
      </section>

      <section className={styles.card}>
        <h2>Holidays and special hours</h2>
        <p className={styles.hint}>
          Closed for a holiday or a private party? Add it here. The website and Google show it on that day, the
          &quot;Open now&quot; sign stays off, and it removes itself afterwards. Add an announcement in Website settings
          too if you want to warn people ahead of time.
        </p>
        {closures.length > 0 ? (
          <ul className={styles.list} style={{ marginBottom: 16 }}>
            {closures.map((closure) => (
              <li key={closure.id} className={styles.spread} style={{ borderBottom: "1px solid var(--line)", paddingBottom: 10 }}>
                <span className={styles.itemTitle}>
                  <b>{closure.label}</b>
                  <small>
                    {dateLabel(closure.date)} · {closure.closed ? "Closed all day" : closure.note || "Open, special hours"}
                  </small>
                </span>
                <QuickAction action={deleteClosure} fields={{ id: closure.id }} label="Remove" tone="danger" />
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty} style={{ marginBottom: 16 }}>
            Nothing coming up.
          </p>
        )}
        <ActionForm action={addClosure} submit="Add" resetOnSuccess>
          <div className={styles.grid3}>
            <label className={styles.field}>
              <span>Date</span>
              <input type="date" name="date" required min={day} />
            </label>
            <label className={styles.field}>
              <span>What it&apos;s for</span>
              <input name="label" required maxLength={60} placeholder="e.g. Christmas Day" />
            </label>
            <label className={styles.field}>
              <span>That day we&apos;re</span>
              <select name="closed" defaultValue="closed">
                <option value="closed">Closed all day</option>
                <option value="open">Open, with a note</option>
              </select>
            </label>
          </div>
          <label className={styles.field}>
            <span>Note (optional)</span>
            <input name="note" maxLength={100} placeholder="e.g. Closing at 10PM" />
          </label>
        </ActionForm>
      </section>
    </>
  );
}
