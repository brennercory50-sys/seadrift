import type { ReactNode } from "react";
import styles from "./broadcast.module.css";

/** A section's tab label and slanted two-tone heading, with optional extras on the right. */
export function SectionHead({
  kick,
  title,
  accent,
  id,
  children,
}: {
  kick: string;
  title: string;
  accent: string;
  id?: string;
  children?: ReactNode;
}) {
  return (
    <div className={styles.head}>
      <div>
        <span className={styles.kick}>{kick}</span>
        <h2 id={id}>
          {title} <em>{accent}</em>
        </h2>
      </div>
      {children}
    </div>
  );
}
