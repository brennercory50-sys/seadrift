import { PHONE, TEL } from "@/lib/business";
import styles from "./broadcast.module.css";

/** The teal "Bring the whole crew" band that closes each Broadcast page. */
export function PartyBand({
  title = "Bring the whole crew",
  text = "We'll help celebrate any party: birthdays, game days, whatever you've got. Call and ask for a manager.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className={styles.party} aria-labelledby="party-title">
      <div className={styles.stripe} aria-hidden="true" />
      <div className={`wrap ${styles.partyInner}`}>
        <div>
          <h2 id="party-title">{title}</h2>
          <p>{text}</p>
        </div>
        <a className={`${styles.btn} ${styles.btnInk}`} href={TEL}>
          Call {PHONE}
        </a>
      </div>
      <div className={styles.stripe} aria-hidden="true" />
    </section>
  );
}
