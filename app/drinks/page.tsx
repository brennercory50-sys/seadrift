import { JsonLd } from "@/components/JsonLd";
import Image from "next/image";
import Link from "next/link";
import styles from "./page.module.css";
import { DrinksExplorer } from "./DrinksExplorer";
import type { MenuSectionDoc } from "@/lib/content/types";
import { getBarConfig, getDrinks, publicSections, dailyOffers, today } from "@/lib/server/content";
import { facts } from "@/lib/server/facts";
import { closureFor, weeklyShow } from "@/lib/schedule";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/drinks",
  title: "Drinks: Draft Beer & Cocktails in Ormond Beach | Seadrift",
  description:
    "Browse SeaDrift’s draft beer, cocktails, seltzers, wine and current drink specials in Ormond Beach. Check the current menu and hours.",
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
      ...(item.variablePrice ? {} : { offers: {
        "@type": "Offer",
        price: (item.priceCents / 100).toFixed(2),
        priceCurrency: "USD",
        availability: item.soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      } }),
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
  const day = today();
  const closure = closureFor(day,cfg);
  const offers = dailyOffers(day).filter(offer=>offer.kind==="drink");
  return (
    <>
      <JsonLd data={jsonLd(DRINKS)} />

      <main id="main">
        <section className={styles.phead}>
          <Image
            src="/photos/bar.jpg"
            alt=""
            aria-hidden="true"
            fill
            sizes="100vw"
            preload
          />
          <div className="wrap">
            <h1>
              The Drinks
              <span className={styles.script}>Ice Cold. Always.</span>
            </h1>
            <p>
              Draft beer, bottles and cans, seltzers, cocktails and shots.
              During regular hours ({HOURS.open}) — come watch the game with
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

        {closure && <div className={`wrap ${styles.drinkNotice}`} role="status">{closure.label}{closure.closed ? " · Closed today" : closure.note ? ` · ${closure.note}` : ""}</div>}
        {offers.length > 0 && <section className={styles.dsec}><div className="wrap"><div className={styles.dsecHead}><h2>Today&apos;s drink specials</h2></div><div className={styles.items}>{offers.map((offer,i)=><article key={i} className={styles.item}><div className={styles.top}><h3>{offer.name}</h3>{offer.price && <span className={styles.price}>{offer.price}</span>}</div>{offer.detail && <p>{offer.detail}</p>}</article>)}</div></div></section>}
        {process.env.SEADRIFT_PREVIEW_ONLY === "1" && <p className={`wrap ${styles.drinkNotice}`} role="note">Soft drink and hot beverage prices are from the photographed menu. Ask the bar for the current beer, wine and cocktail selection and prices.</p>}
        <DrinksExplorer sections={DRINKS} />

        <section className={styles.cta}>
          <div className="wrap">
            <h2>Drinks Are Bar &amp; Table Service</h2>
            <p>
              Drinks aren&apos;t available for online order — grab a seat and
              we&apos;ll take care of you. For food pickup availability, call the bar.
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

// Date-sensitive information must not serve yesterday’s cached HTML.
export const dynamic = "force-dynamic";
