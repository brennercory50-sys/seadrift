import Link from "next/link";
import styles from "@/components/admin/admin.module.css";
import { ActionForm, QuickAction } from "@/components/admin/ui";
import { dateLabel, weekdayOf } from "@/lib/content/time";
import type { SpecialLine } from "@/lib/content/types";
import { requireUser } from "@/lib/server/auth";
import { getBarConfig, getSettings, getStaff, today, tonightOn } from "@/lib/server/content";
import { programFor } from "@/lib/schedule";
import { clearTonight, saveTonight } from "../../actions";

function Lines({ prefix, lines, rows, label }: { prefix: string; lines: SpecialLine[]; rows: number; label: string }) {
  const filled = [...lines, ...Array.from({ length: Math.max(0, rows - lines.length) }, () => undefined)];
  return (
    <fieldset className={styles.form} style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className={styles.legend}>{label}</legend>
      {filled.map((line, i) => (
        <div className={styles.grid3} key={i}>
          <label className={styles.field}>
            <span className={styles.sr}>Name {i + 1}</span>
            <input name={`${prefix}Name`} defaultValue={line?.name ?? ""} placeholder="e.g. Grouper sandwich" maxLength={80} />
          </label>
          <label className={styles.field}>
            <span className={styles.sr}>Details {i + 1}</span>
            <input name={`${prefix}Detail`} defaultValue={line?.detail ?? ""} placeholder="Details (optional)" maxLength={160} />
          </label>
          <label className={styles.field}>
            <span className={styles.sr}>Price {i + 1}</span>
            <input name={`${prefix}Price`} defaultValue={line?.price ?? ""} placeholder="Price, e.g. $14.95" maxLength={20} />
          </label>
        </div>
      ))}
    </fieldset>
  );
}

export default async function TonightPage() {
  await requireUser();
  const day = today();
  const post = tonightOn(day);
  const program = programFor(weekdayOf(day), getBarConfig());
  const staff = getStaff().filter((member) => member.active);
  const showStaff = getSettings().showBartendersTonight;

  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Tonight at Seadrift</h1>
          <p className={styles.lede}>
            Post today&apos;s specials and what&apos;s on. It goes on the homepage straight away and clears itself
            at 5 AM, so tomorrow starts fresh.
          </p>
        </div>
        {post && (
          <QuickAction action={clearTonight} fields={{}} label="Clear tonight's post" tone="danger" confirm="Clear tonight's post from the website?" />
        )}
      </div>

      <section className={styles.card}>
        <h2>{dateLabel(day)}</h2>
        <p className={styles.hint}>
          Already on the site from the weekly schedule:{" "}
          {[program.allDay?.title, program.night && `${program.night.title} (${program.night.detail})`]
            .filter(Boolean)
            .join(" · ") || "nothing special"}
          . You only need to add what&apos;s extra today.
        </p>

        <ActionForm action={saveTonight} submit={post ? "Update the website" : "Post to the website"}>
          <label className={styles.field}>
            <span>Headline</span>
            <input
              name="headline"
              defaultValue={post?.headline ?? ""}
              placeholder="e.g. Steelers vs Browns on every screen"
              maxLength={90}
            />
            <small>The big line on the homepage banner. Leave empty to keep the usual one.</small>
          </label>

          <Lines prefix="food" lines={post?.foodSpecials ?? []} rows={4} label="Food specials" />
          <Lines prefix="drink" lines={post?.drinkSpecials ?? []} rows={3} label="Drink specials" />

          <fieldset className={styles.form} style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className={styles.legend}>Entertainment (optional)</legend>
            <div className={styles.grid3}>
              <label className={styles.field}>
                <span>What</span>
                <input name="entTitle" defaultValue={post?.entertainment?.title ?? ""} placeholder="e.g. The Tide Riders" maxLength={80} />
              </label>
              <label className={styles.field}>
                <span>When</span>
                <input name="entTime" defaultValue={post?.entertainment?.time ?? ""} placeholder="e.g. 9PM" maxLength={40} />
              </label>
              <label className={styles.field}>
                <span>Details</span>
                <input name="entDetail" defaultValue={post?.entertainment?.detail ?? ""} placeholder="e.g. Classic rock, no cover" maxLength={160} />
              </label>
            </div>
          </fieldset>

          <label className={styles.field}>
            <span>Note (optional)</span>
            <textarea name="note" defaultValue={post?.note ?? ""} maxLength={400} placeholder="Anything else people should know tonight." />
          </label>

          {staff.length > 0 && (
            <fieldset className={styles.form} style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className={styles.legend}>Behind the bar tonight</legend>
              <p className={styles.hint} style={{ margin: 0 }}>
                {showStaff ? (
                  "Shown on the website."
                ) : (
                  <>
                    Kept private: the website doesn&apos;t show who&apos;s working. The owner can change that in{" "}
                    <Link href="/admin/settings">Website settings</Link>.
                  </>
                )}
              </p>
              <div className={styles.days}>
                {staff.map((member) => (
                  <label key={member.id}>
                    <input
                      type="checkbox"
                      name="bartenders"
                      value={member.id}
                      defaultChecked={post?.bartenders.includes(member.id)}
                    />
                    {member.name}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        </ActionForm>
      </section>
    </>
  );
}
