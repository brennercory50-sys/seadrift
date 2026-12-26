import Link from "next/link";
import styles from "@/components/admin/admin.module.css";
import { dateLabel, shortDateLabel, timeLabel, weekdayOf } from "@/lib/content/time";
import { requireUser } from "@/lib/server/auth";
import {
  getAudit,
  getBarConfig,
  getDrinks,
  getMenu,
  getMessages,
  dailyOffers,
  today,
  tonightOn,
  upcomingEvents,
} from "@/lib/server/content";
import { storageStatus } from "@/lib/server/store";
import { closureFor, programFor } from "@/lib/schedule";

const when = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export default async function Overview({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser();
  const { denied } = await searchParams;
  const day = today();
  const cfg = getBarConfig();
  const program = programFor(weekdayOf(day), cfg);
  const closure = closureFor(day, cfg);
  const post = tonightOn(day);
  const specials = dailyOffers(day);
  const events = upcomingEvents(day);
  const todaysEvents = events.filter((event) => event.date === day);
  const unread = getMessages().filter((m) => m.status === "new").length;
  const soldOut = [...getMenu(), ...getDrinks()].filter(s=>!s.hidden).flatMap((s) => s.items).filter((i) => i.soldOut && !i.hidden);
  const storage = storageStatus();
  const audit = getAudit().slice(0, 8);

  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Hi {user.name && user.name !== "Owner" ? user.name : "there"}</h1>
          <p className={styles.lede}>{dateLabel(day)} at Seadrift.</p>
        </div>
        <Link className={styles.btn} href="/admin/tonight">
          {post ? "Edit tonight's post" : "Post tonight's specials"}
        </Link>
      </div>

      {denied && (
        <p className={styles.notice}>
          <strong>Owner only.</strong> Ask the owner to make that change, or to give your login owner access.
        </p>
      )}

      {!storage.writable && <p className={styles.notice} role="alert"><strong>Storage unavailable.</strong> Contact your developer before saving content.</p>}
      {!storage.persistent && process.env.NODE_ENV === "production" && (
        <p className={styles.notice}>
          <strong>Changes aren&apos;t permanent yet.</strong> A Railway volume is not confirmed for the active data path. Changes may be lost on a redeploy. Contact your web developer before redeploying or attaching storage so existing records can be preserved.
        </p>
      )}

      <div className={styles.stats}>
        <Link className={styles.stat} href="/admin/messages">
          <b>{unread}</b>
          <span>New message{unread === 1 ? "" : "s"}</span>
        </Link>
        <Link className={styles.stat} href="/admin/events">
          <b>{events.length}</b>
          <span>Upcoming event{events.length === 1 ? "" : "s"}</span>
        </Link>
        <Link className={styles.stat} href="/admin/specials">
          <b>{specials.length}</b>
          <span>Special{specials.length === 1 ? "" : "s"} running today</span>
        </Link>
        <Link className={styles.stat} href="/admin/menu">
          <b>{soldOut.length}</b>
          <span>Item{soldOut.length === 1 ? "" : "s"} marked sold out</span>
        </Link>
      </div>

      <section className={styles.card}>
        <h2>Quick actions</h2>
        <div className={styles.quickLinks}>
          <Link href="/admin/tonight">Post today’s specials</Link><Link href="/admin/menu">Update food availability</Link><Link href="/admin/drinks">Update drink availability</Link><Link href="/admin/events">Manage events</Link><Link href="/admin/messages">Review inquiries</Link>{user.role === "owner" && <Link href="/admin/hours">Set hours or closures</Link>}
        </div>
      </section>
      <section className={styles.card}>
        <h2>Today on the website</h2>
        <p className={styles.hint}>What customers see for today. It changes over by itself at 5 AM.</p>
        <table className={styles.table}>
          <tbody>
            <tr>
              <th scope="row">Hours</th>
              <td>
                {closure ? (
                  <>
                    <b>{closure.label}</b>: {closure.closed ? "closed all day" : closure.note || "special hours"}
                  </>
                ) : (
                  <>
                    Open {cfg.labels.hours}, full menu till {cfg.labels.kitchenCloses}
                  </>
                )}
              </td>
            </tr>
            {closure?.closed ? <tr><th scope="row">Public offers</th><td>Suppressed for this closed bar day.</td></tr> : <>
            <tr>
              <th scope="row">All day</th>
              <td>{program.allDay ? `${program.allDay.title}${program.allDay.detail ? ` · ${program.allDay.detail}` : ""}` : "—"}</td>
            </tr>
            <tr>
              <th scope="row">Tonight</th>
              <td>{program.night ? `${program.night.title} · ${program.night.detail}` : "—"}</td>
            </tr>
            <tr>
              <th scope="row">Your post</th>
              <td>
                {post ? (
                  <>
                    <b>{post.headline || "Posted"}</b>
                    {post.foodSpecials.length + post.drinkSpecials.length > 0 &&
                      ` · ${post.foodSpecials.length + post.drinkSpecials.length} special(s)`}
                  </>
                ) : (
                  <Link href="/admin/tonight">Nothing posted for tonight yet</Link>
                )}
              </td>
            </tr>
            <tr>
              <th scope="row">Specials</th>
              <td>{specials.length ? specials.map((s) => s.name).join(", ") : "—"}</td>
            </tr>
            </>}
            <tr>
              <th scope="row">Events</th>
              <td>
                {todaysEvents.length
                  ? todaysEvents.map((e) => `${e.title} at ${timeLabel(e.start)}`).join(", ")
                  : events[0]
                    ? `Next: ${events[0].title}, ${shortDateLabel(events[0].date)}`
                    : "—"}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {soldOut.length > 0 && (
        <section className={styles.card}>
          <h2>Marked sold out</h2>
          <p className={styles.hint}>Remember to switch these back on when they&apos;re in stock.</p>
          <p>{soldOut.map((item) => item.name).join(", ")}</p>
        </section>
      )}

      <section className={styles.card}>
        <h2>Recent changes</h2>
        {audit.length ? (
          <table className={styles.table}>
            <tbody>
              {audit.map((entry) => (
                <tr key={entry.at + entry.what}>
                  <td style={{ whiteSpace: "nowrap" }}>{when.format(new Date(entry.at))}</td>
                  <td>{entry.who}</td>
                  <td>{entry.what}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className={styles.empty}>No changes yet. Everything on the website is as it was built.</p>
        )}
      </section>
    </>
  );
}
