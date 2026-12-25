import { getStaff } from "@/lib/server/content";
import styles from "./broadcast.module.css";

/**
 * The bartender cards ("Starting lineup"), from the owner's staff list.
 * Shows names, roles, short bios and photos; never which nights anyone
 * works.
 */
export function Lineup() {
  if (!(process.env.SEADRIFT_STAFF_PUBLIC === "1" && process.env.SEADRIFT_PREVIEW_ONLY === "0")) return null;
  const crew = getStaff().filter((member) => member.active);
  if (crew.length === 0) return null;
  return (
    <ul className={styles.lineup}>
      {crew.map((person) => (
        <li className={styles.player} key={person.id} data-photo={person.photo ? "" : undefined}>
          {person.photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- owner uploads, already resized
            <img className={styles.playerPhoto} src={person.photo} alt="" loading="lazy" />
          ) : (
            <span className={styles.big} aria-hidden="true">
              {person.name.charAt(0)}
            </span>
          )}
          <span className={styles.pos}>{person.role || "Bartender"}</span>
          <h3>{person.name}</h3>
          <p>{person.bio || "Behind the bar"}</p>
        </li>
      ))}
    </ul>
  );
}
