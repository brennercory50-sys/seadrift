import Link from "next/link";
import styles from "@/components/admin/admin.module.css";
import { ActionForm } from "@/components/admin/ui";
import { requireUser } from "@/lib/server/auth";
import { getSports } from "@/lib/server/content";
import { saveSports } from "../../actions";

const LEAGUES = [
  ["nfl", "NFL"],
  ["ncaaf", "College football"],
  ["nba", "NBA"],
  ["ncaab", "College basketball"],
  ["nhl", "NHL"],
  ["mlb", "MLB"],
  ["wnba", "WNBA"],
] as const;

export default async function SportsPage() {
  await requireUser();
  const sports = getSports();
  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Sports board</h1>
          <p className={styles.lede}>
            The &quot;Who&apos;s playing&quot; board fills itself from ESPN&apos;s schedule all day, with live scores
            and channels. Browns games always go to the top. Choose which leagues it shows.
          </p>
        </div>
      </div>
      <section className={styles.card}>
        <ActionForm action={saveSports}>
          <fieldset className={styles.field} style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className={styles.legend}>Leagues on the board</legend>
            <div className={styles.days}>
              {LEAGUES.map(([key, label]) => (
                <label key={key}>
                  <input type="checkbox" name="leagues" value={key} defaultChecked={sports.leagues.includes(key)} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <label className={styles.field}>
            <span>Note under the board (optional)</span>
            <input name="note" defaultValue={sports.note ?? ""} maxLength={120} placeholder="e.g. Ask us to put your game on" />
          </label>
        </ActionForm>
      </section>
      <p className={styles.hint}>
        Showing a fight, a race or a soccer match that isn&apos;t on the board? Add it as an{" "}
        <Link href="/admin/events">event</Link> with the type &quot;Sports / watch party&quot;.
      </p>
    </>
  );
}
