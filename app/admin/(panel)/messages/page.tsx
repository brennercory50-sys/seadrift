import styles from "@/components/admin/admin.module.css";
import { QuickAction } from "@/components/admin/ui";
import { dateLabel } from "@/lib/content/time";
import { requireUser } from "@/lib/server/auth";
import { getMessages } from "@/lib/server/content";
import { deleteMessage, setMessageStatus } from "../../actions";

const when = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const user = await requireUser();
  const { show } = await searchParams;
  const all = getMessages();
  const archived = show === "archived";
  const list = all.filter((m) => (archived ? m.status === "archived" : m.status !== "archived"));

  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Messages</h1>
          <p className={styles.lede}>
            Party inquiries and messages from the website&apos;s Contact page. Reply by phone or email; tap
            &quot;Archive&quot; once it&apos;s handled.
          </p>
        </div>
        <a className={styles.btnGhost} href={archived ? "/admin/messages" : "/admin/messages?show=archived"}>
          {archived ? "Show current" : "Show archived"}
        </a>
      </div>

      {list.length === 0 ? (
        <p className={styles.empty}>{archived ? "Nothing archived." : "No messages. New ones show up here."}</p>
      ) : (
        <ul className={styles.list}>
          {list.map((m) => (
            <li key={m.id} className={styles.card} style={{ marginBottom: 0 }}>
              <div className={styles.spread}>
                <span className={styles.itemTitle}>
                  <b>
                    {m.kind === "party" ? "Party inquiry" : "Message"} from {m.name}
                  </b>
                  <small>{when.format(new Date(m.createdAt))}</small>
                </span>
                {m.status === "new" && (
                  <span className={styles.tag} data-tone="new">
                    New
                  </span>
                )}
              </div>
              <table className={styles.table} style={{ margin: "10px 0" }}>
                <tbody>
                  <tr>
                    <th scope="row">Email</th>
                    <td>
                      <a href={`mailto:${m.email}`}>{m.email}</a>
                    </td>
                  </tr>
                  {m.phone && (
                    <tr>
                      <th scope="row">Phone</th>
                      <td>
                        <a href={`tel:${m.phone.replace(/[^\d+]/g, "")}`}>{m.phone}</a>
                      </td>
                    </tr>
                  )}
                  {m.kind === "party" && (
                    <>
                      {m.eventDate && (
                        <tr>
                          <th scope="row">Date</th>
                          <td>{dateLabel(m.eventDate)}</td>
                        </tr>
                      )}
                      {m.guests && (
                        <tr>
                          <th scope="row">Guests</th>
                          <td>{m.guests}</td>
                        </tr>
                      )}
                      {m.eventType && (
                        <tr>
                          <th scope="row">Occasion</th>
                          <td>{m.eventType}</td>
                        </tr>
                      )}
                    </>
                  )}
                </tbody>
              </table>
              {m.message && <p className={styles.message}>{m.message}</p>}
              <p className={styles.hint}>
                Email alert: {m.notification?.status === "accepted" ? "Accepted by mail provider (delivery not verified)" : m.notification?.status === "failed" ? "Failed — contact this customer directly" : m.notification?.status === "pending" ? "Pending or interrupted — check the inquiry directly" : "Unknown — older inquiry"}
              </p>
              <div className={styles.row} style={{ marginTop: 10 }}>
                {m.status === "new" && <QuickAction action={setMessageStatus} fields={{ id: m.id, status: "read" }} label="Mark read" />}
                {m.status !== "archived" ? (
                  <QuickAction action={setMessageStatus} fields={{ id: m.id, status: "archived" }} label="Archive" />
                ) : (
                  <QuickAction action={setMessageStatus} fields={{ id: m.id, status: "read" }} label="Move back" />
                )}
                {user.role === "owner" && (
                  <QuickAction action={deleteMessage} fields={{ id: m.id }} label="Delete" tone="danger" confirm="Delete this message for good?" />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
