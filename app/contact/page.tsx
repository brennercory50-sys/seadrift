import { JsonLd } from "@/components/JsonLd";
import styles from "@/components/broadcast/broadcast.module.css";
import pages from "@/components/broadcast/pages.module.css";
import { ContactForm, PartyForm } from "@/components/broadcast/ContactForms";
import { PageHero } from "@/components/broadcast/PageHero";
import { SectionHead } from "@/components/broadcast/SectionHead";
import { fontVariables } from "@/components/broadcast/fonts";
import { inquiriesEnabled } from "@/lib/server/inquiry-ready";
import { facts } from "@/lib/server/facts";
import {
  breadcrumbNode,
  businessNode,
  graph,
  pageMetadata,
  webPageNode,
  websiteNode,
  type Crumb,
} from "@/lib/seo";
import Image from "next/image";
import { CoastalIcon } from "@/components/broadcast/CoastalIcon";
import aerial from "@/public/photos/aerial.jpg";
import beach from "@/public/photos/beach.jpg";
import storefront from "@/public/seadrift-exterior.jpg";

export const dynamic = "force-dynamic";

const PATH = "/contact";
const TITLE = "Contact Seadrift & Plan a Party | Ormond Beach Sports Bar";
const DESCRIPTION =
  "Plan a birthday, watch party or work party at Seadrift Sports Bar & Grill in Ormond Beach, or send us a message. Call the bar directly for details.";

export const metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION, shareTitle: "Contact Seadrift and plan your party" });

const CRUMBS: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "Contact", path: PATH },
];

function jsonLd() {
  return graph([
    businessNode(),
    websiteNode,
    webPageNode({ path: PATH, name: TITLE, description: DESCRIPTION, type: "ContactPage", image: "/photos/beach.jpg" }),
    breadcrumbNode(PATH, CRUMBS),
  ]);
}

export default function ContactPage() {
  const previewOnly = process.env.SEADRIFT_PREVIEW_ONLY === "1";
  const { PHONE, TEL, EMAIL, ADDRESS, DIRECTIONS_URL, MAP_URL, MAP_EMBED_URL, HOURS } = facts();
  const enabled = inquiriesEnabled();
  return (
    <>
      <JsonLd data={jsonLd()} />
      <main id="main" className={`${styles.home} ${fontVariables}`}>
        <PageHero
          crumbs={CRUMBS}
          eyebrow="Contact & parties · Ormond Beach"
          title="Contact"
          accent="us."
          intro={
            <>
              Planning a birthday, a watch party or a night out with the crew? {previewOnly ? "This demonstration does not collect inquiries. Please call the venue directly." : enabled ? "Tell us about it and we’ll get back to you. For anything today, calling is quickest." : "Call the bar directly to discuss your plans."}
            </>
          }
          ctas={
            <>
              <a className={`${styles.btn} ${styles.btnTeal}`} href={TEL}>
                Call {PHONE}
              </a>
              <a className={`${styles.btn} ${styles.btnWhite}`} href={DIRECTIONS_URL}>
                Directions
              </a>
            </>
          }
          photo={beach}
          stats={[
            { label: "Open daily", value: HOURS.open },
            { label: "Phone", value: PHONE },
            { label: "Address", value: ADDRESS.street },
          ]}
        />

        <section className={styles.section} aria-label="Visit Seadrift">
          <div className={`wrap ${pages.contactGrid}`}>
            <Image src={storefront} alt="SeaDrift exterior" sizes="(max-width: 700px) 90vw, 50vw" style={{width:"100%",height:"auto",borderRadius:16,border:"1px solid #38dce4"}} />
            <div className={pages.formCard}>
              <h2>Venue information</h2>
              <dl className={pages.venueDetails}>
                <div><CoastalIcon name="pin"/><dt>Address</dt><dd>{ADDRESS.street}<br />{ADDRESS.city}, {ADDRESS.region} {ADDRESS.postalCode}</dd></div>
                <div><CoastalIcon name="phone"/><dt>Phone</dt><dd><a href={TEL}>{PHONE}</a></dd></div>
                <div><CoastalIcon name="mail"/><dt>Email</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
                <div><CoastalIcon name="clock"/><dt>Hours</dt><dd>Open daily {HOURS.open}</dd></div>
              </dl>
              <a className={`${styles.btn} ${styles.btnTeal}`} href={DIRECTIONS_URL}>Get directions</a>
            </div>
          </div>
          <div className={`wrap ${pages.contactGrid} ${pages.contactSecond}`}>
            <div className={pages.mapPanel}>
              <a className={pages.locationPhoto} href={MAP_URL} aria-label="Open map to SeaDrift Sports Bar & Grill">
                <Image src={aerial} alt="Aerial photo of the SeaDrift location near the ocean" fill sizes="(max-width: 760px) 90vw, 600px" />
                <span><CoastalIcon name="pin"/> SeaDrift Sports Bar &amp; Grill</span>
              </a>
              <div className={pages.mapActions}><a className={`${styles.btn} ${styles.btnTeal}`} href={DIRECTIONS_URL}>Get directions</a><a href={MAP_URL}>Open full map ↗</a></div>
              <details className={pages.mapDetails}><summary>Show interactive map</summary><iframe title="Map to SeaDrift Sports Bar & Grill" src={MAP_EMBED_URL} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></details>
            </div>
            <div className={pages.formCard}>
              <h2>Quick contact</h2>
              <div className={pages.quickActions}>
                <a className={`${styles.btn} ${styles.btnWhite}`} href={TEL}><CoastalIcon name="phone"/> Call now</a>
                <a className={`${styles.btn} ${styles.btnWhite}`} href={`mailto:${EMAIL}`}><CoastalIcon name="mail"/> Email us</a>
                <a className={`${styles.btn} ${styles.btnWhite}`} href="#party"><CoastalIcon name="calendar"/> Party inquiry</a>
              </div>
            </div>
          </div>
        </section>
        <section className={styles.section} id="party" aria-labelledby="party-form-title">
          <div className="wrap">
            <SectionHead id="party-form-title" kick="Parties" title="Plan a" accent="party">
              <p>{previewOnly ? "Online inquiries are disabled in this demonstration." : enabled ? "Birthdays, game days, work parties: send the details and a manager will be in touch." : "Birthdays, game days and work parties: call the bar to discuss your plans."}</p>
            </SectionHead>
            <div className={pages.contactGrid}>
              <div className={pages.formCard}>
                <h2>Party inquiry</h2>
                {previewOnly ? <p role="note">Demo only. <a href={TEL}>Call {PHONE}</a> to speak with the venue.</p> : enabled ? <><p>The more you tell us, the better we can set it up.</p><PartyForm /></> : <><p>Online party inquiries are unavailable.</p><a className={`${styles.btn} ${styles.btnTeal}`} href={TEL}>Please call {PHONE}</a></>}
              </div>
              <div className={pages.formCard} id="message">
                <h2>Send a message</h2>
                <p>
                  Questions, feedback or anything else. Or email{" "}
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                </p>
                {previewOnly ? <p role="note">No personal information is collected here. <a href={TEL}>Call {PHONE}</a>.</p> : enabled ? <ContactForm /> : <><p>Online messages are unavailable.</p><a className={`${styles.btn} ${styles.btnTeal}`} href={TEL}>Please call {PHONE}</a></>}
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
