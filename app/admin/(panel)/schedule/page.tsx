import styles from "@/components/admin/admin.module.css";
import { ActionForm } from "@/components/admin/ui";
import { requireUser } from "@/lib/server/auth";
import { getHours, getWeek } from "@/lib/server/content";
import { buildProgram } from "@/lib/content/program";
import type { DayPlan, Weekday } from "@/lib/content/types";
import { saveDay } from "../../actions";

const NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ORDER: Weekday[] = [1, 2, 3, 4, 5, 6, 0];

function DayForm({ plan }: { plan: DayPlan }) {
  const preview = buildProgram(plan, getHours());
  return (
    <details className={styles.item}>
      <summary>
        <span className={styles.itemTitle}>
          <b>{NAMES[plan.day]}</b>
          <small>
            {[plan.allDay?.title, plan.night?.title, plan.freePool && !plan.allDay ? "Free pool" : ""]
              .filter(Boolean)
              .join(" · ") || "Nothing scheduled"}
          </small>
        </span>
      </summary>
      <div className={styles.itemBody}>
        <ActionForm action={saveDay} submit={`Save ${NAMES[plan.day]}`}>
          <input type="hidden" name="day" value={plan.day} />
          <div className={styles.grid2}>
            <label className={styles.field}>
              <span>All-day special or theme</span>
              <input name="allTitle" defaultValue={plan.allDay?.title ?? ""} placeholder="e.g. Taco Tuesday" maxLength={60} />
            </label>
            <label className={styles.field}>
              <span>Details</span>
              <input name="allDetail" defaultValue={plan.allDay?.detail ?? ""} placeholder="e.g. Tacos all day" maxLength={80} />
            </label>
          </div>
          <label className={styles.field}>
            <span>On the homepage timeline, show it</span>
            <select name="lane" defaultValue={plan.allDay?.lane ?? "kitchen"}>
              <option value="kitchen">While the full kitchen is open (food specials)</option>
              <option value="allday">From open to close</option>
              <option value="none">Don&apos;t show it on the timeline</option>
            </select>
          </label>

          <div className={styles.grid2}>
            <label className={styles.field}>
              <span>Night entertainment</span>
              <input name="nightTitle" defaultValue={plan.night?.title ?? ""} placeholder="e.g. Karaoke" maxLength={60} />
            </label>
            <label className={styles.field}>
              <span>Details</span>
              <input name="nightDetail" defaultValue={plan.night?.detail ?? ""} placeholder="e.g. Light-up dance floor" maxLength={80} />
            </label>
          </div>
          <div className={styles.grid3}>
            <label className={styles.field}>
              <span>Starts</span>
              <input type="time" name="nightStart" defaultValue={plan.night?.start ?? "21:00"} />
            </label>
            <label className={styles.field}>
              <span>Ends</span>
              <input type="time" name="nightEnd" defaultValue={plan.night?.end ?? "01:00"} />
            </label>
            <label className={styles.check} style={{ alignSelf: "end" }}>
              <input type="checkbox" name="timesTba" defaultChecked={plan.night?.timesTba} />
              Times aren&apos;t set (just say &quot;tonight&quot;)
            </label>
          </div>

          <label className={styles.check}>
            <input type="checkbox" name="freePool" defaultChecked={plan.freePool} />
            Free pool all day
          </label>

          <div className={styles.grid2}>
            <label className={styles.field}>
              <span>Homepage banner headline (optional)</span>
              <input name="headline" defaultValue={plan.headline ?? ""} placeholder={preview.banner.main} maxLength={60} />
              <small>Leave empty to use: {preview.banner.main}</small>
            </label>
            <label className={styles.field}>
              <span>Banner second line (optional)</span>
              <input name="subline" defaultValue={plan.subline ?? ""} placeholder={preview.banner.side} maxLength={60} />
              <small>Leave empty to use: {preview.banner.side || "nothing"}</small>
            </label>
          </div>
        </ActionForm>
      </div>
    </details>
  );
}

export default async function SchedulePage() {
  await requireUser("owner");
  const week = getWeek();
  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Weekly schedule</h1>
          <p className={styles.lede}>
            What happens every week: specials like Taco Tuesday, karaoke, live music and free pool. It repeats by
            itself and drives the homepage banner, the &quot;This week&quot; ticker, today&apos;s timeline and the TV
            guide. For one-off nights, use Events instead.
          </p>
        </div>
      </div>
      <ul className={styles.list}>
        {ORDER.map((day) => (
          <li key={day}>
            <DayForm plan={week.find((plan) => plan.day === day) ?? { day }} />
          </li>
        ))}
      </ul>
    </>
  );
}
