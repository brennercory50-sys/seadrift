import Link from "next/link";
import { facts } from "@/lib/server/facts";
import styles from "./broadcast.module.css";

/** The teal "Bring the whole crew" band that closes each Broadcast page. */
export function PartyBand({
  title = "Bring the whole crew",
  text = "We'll help celebrate any party: birthdays, game days, whatever you've got. Call and ask for a manager, or send us the details.",
}: {
  title?: string;
  text?: string;
}) {
  const { PHONE, TEL } = facts();
  return (
    <section className={styles.party} aria-labelledby="party-title">
      <div className={styles.stripe} aria-hidden="true" />
      <div className={`wrap ${styles.partyInner}`}>
        <div>
          <h2 id="party-title">{title}</h2>
          <p>{text}</p>
        </div>
        <div className={styles.partyActions}>
          <a className={`${styles.btn} ${styles.btnInk}`} href={TEL}>
            Call {PHONE}
          </a>
          <Link className={`${styles.btn} ${styles.btnWhite}`} href="/contact#party">
            Plan a party
          </Link>
        </div>
      </div>
      <div className={styles.stripe} aria-hidden="true" />
    </section>
  );
}
