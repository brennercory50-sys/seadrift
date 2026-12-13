import Image from "next/image";
import Link from "next/link";
import styles from "./page.module.css";
import { formatDrinkPrice } from "@/lib/drinks";
import type { MenuSectionDoc } from "@/lib/content/types";
import { getBarConfig, getDrinks, publicSections } from "@/lib/server/content";
import { facts } from "@/lib/server/facts";
import { weeklyShow } from "@/lib/schedule";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/drinks",
  title: "Drinks: Draft Beer & Cocktails in Ormond Beach | Seadrift",
  description:
    "The Seadrift drink menu: draft beer, bottles and cans, seltzers, cocktails, shots and wine. $5 drafts at happy hour, 11AM to 7PM. Open daily till 2AM.",
  shareTitle: "Drinks at Seadrift: draft beer, cocktails and shots",
});

function jsonLd(DRINKS: MenuSectionDoc[]) {
  return {
  "@context": "https://schema.org",
  "@type": "Menu",
  "@id": "https://www.seadriftobs.com/drinks#drinks",
  name: "Seadrift Sports Bar & Grill Drink Menu",
  url: "https://www.seadriftobs.com/drinks",
  inLanguage: "en-US",
  hasMenuSection: DRINKS.map((section) => ({
    "@type": "MenuSection",
    name: section.title,
    hasMenuItem: section.items.map((item) => ({
      "@type": "MenuItem",
      name: item.name,
      ...(item.desc ? { description: item.desc } : {}),
      offers: {
        "@type": "Offer",
        price: (item.priceCents / 100).toFixed(2),
        priceCurrency: "USD",
      },
    })),
  })),
  };
}

const DAY_PLURAL = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];

export default function DrinksPage() {
  const DRINKS = publicSections(getDrinks());
  const { PHONE, TEL, HOURS } = facts();
  const cfg = getBarConfig();
  const poolDays = cfg.week.filter((entry) => entry.freePool).map((entry) => DAY_PLURAL[entry.day]);
  const show = weeklyShow(cfg);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd(DRINKS)).replace(/</g, "\\u003c"),
        }}
      />

      <main id="main">
        <section className={styles.phead}>
          <div className={styles.pheadMedia} aria-hidden="true">
            <Image
              src="/photos/bar.jpg"
              alt=""
              fill
              preload
              quality={90}
              sizes="100vw"
            />
          </div>
          <div className="wrap">
            <h1>
              The Drinks
              <span className={styles.script}>Ice Cold. Always.</span>
            </h1>
            <p>
              Draft beer, bottles and cans, seltzers, cocktails and shots.
              Pouring every day from 11AM till 2AM — come watch the game with
              something cold in your hand.
            </p>
          </div>
        </section>

        <div className={styles.servedbar}>
          <div className="wrap">
            <span>
              <b>Open Daily</b> {HOURS.open}
            </span>
            {poolDays.length > 0 && (
              <span>
                <b>Free Pool</b> {poolDays.join(" & ")}
              </span>
            )}
            {show && (
              <span>
                <b>{show.title}</b> {show.days} {show.time.split(" – ")[0]}
              </span>
            )}
          </div>
        </div>

        <nav className={styles.jump} aria-label="Drink categories">
          <div className="wrap">
            {DRINKS.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.title}
              </a>
            ))}
          </div>
        </nav>

        {DRINKS.map((section) => (
          <section className={styles.dsec} id={section.id} key={section.id}>
            <div className="wrap">
              <div className={styles.dsecHead}>
                <h2>{section.title}</h2>
                {section.blurb && <p>{section.blurb}</p>}
              </div>
              <div className={styles.items}>
                {section.items.map((item) => (
                  <div
                    className={`${styles.item}${item.hot && !item.soldOut ? ` ${styles.itemHot}` : ""}${item.soldOut ? ` ${styles.itemOut}` : ""}`}
                    key={item.id}
                  >
                    <div className={styles.top}>
                      <h3>{item.name}</h3>
                      <span className={styles.dots} />
                      <span className={styles.price}>
                        {formatDrinkPrice(item.priceCents)}
                      </span>
                    </div>
                    {item.desc && <p>{item.desc}</p>}
                    {item.soldOut && <span className={styles.outTag}>Out right now</span>}
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))}

        <section className={styles.cta}>
          <div className="wrap">
            <h2>Drinks Are Bar &amp; Table Service</h2>
            <p>
              Drinks aren&apos;t available for online order — grab a seat and
              we&apos;ll take care of you. Food can be ordered ahead from the
              menu.
            </p>
            <div className={styles.acts}>
              <Link className="btn btn-brand" href="/menu">
                Food Menu
              </Link>
              <a className={`btn btn-ghost ${styles.ctaGhost}`} href={TEL}>
                Call {PHONE}
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
