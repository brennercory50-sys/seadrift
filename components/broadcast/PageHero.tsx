import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { Crumb } from "@/lib/seo";
import styles from "./broadcast.module.css";
import pages from "./pages.module.css";

export type Stat = { label: string; value: string };

/**
 * The top of an inner page: breadcrumb, slanted two-line headline over a
 * darkened photo, intro and buttons, with a scoreboard-style stat bar
 * along the bottom.
 */
export function PageHero({
  crumbs,
  eyebrow,
  title,
  accent,
  intro,
  ctas,
  photo,
  photoPosition = "center",
  stats,
}: {
  crumbs: Crumb[];
  eyebrow: string;
  title: string;
  accent: string;
  intro: ReactNode;
  ctas?: ReactNode;
  photo: StaticImageData;
  photoPosition?: string;
  stats: Stat[];
}) {
  return (
    <section className={pages.hero} aria-labelledby="page-title">
      <div className={pages.heroMedia} aria-hidden="true">
        <Image
          src={photo}
          alt=""
          fill
          preload
          quality={90}
          sizes="(max-width: 760px) 100vw, (max-width: 1100px) 1100px, 100vw"
          style={{ objectPosition: photoPosition }}
        />
      </div>

      <div className={`wrap ${pages.heroBody}`}>
        <nav className={pages.crumbs} aria-label="Breadcrumb">
          <ol>
            {crumbs.map((crumb, index) =>
              index === crumbs.length - 1 ? (
                <li key={crumb.path} aria-current="page">
                  {crumb.name}
                </li>
              ) : (
                <li key={crumb.path}>
                  <Link href={crumb.path}>{crumb.name}</Link>
                </li>
              ),
            )}
          </ol>
        </nav>

        <h1 id="page-title" className={pages.title}>
          <span className={styles.eyebrow}>{eyebrow}</span>
          <span className={styles.h1Line}>{title}</span>
          <span className={`${styles.h1Line} ${styles.h1Accent}`}>{accent}</span>
        </h1>
        <p className={pages.intro}>{intro}</p>
        {ctas && <div className={`${styles.ctas} ${pages.heroCtas}`}>{ctas}</div>}
      </div>

      <div className={pages.statBar}>
        <dl className={`wrap ${pages.stats}`}>
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
