import { JsonLd } from "@/components/JsonLd";
import styles from "@/components/broadcast/broadcast.module.css";
import pages from "@/components/broadcast/pages.module.css";
import { ContactForm, PartyForm } from "@/components/broadcast/ContactForms";
import { PageHero } from "@/components/broadcast/PageHero";
import { SectionHead } from "@/components/broadcast/SectionHead";
import { fontVariables } from "@/components/broadcast/fonts";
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
import bar from "@/public/photos/bar.jpg";

const PATH = "/contact";
const TITLE = "Contact Seadrift & Plan a Party | Ormond Beach Sports Bar";
const DESCRIPTION =
  "Plan a birthday, watch party or work party at Seadrift Sports Bar & Grill in Ormond Beach, or send us a message. Call, email or use the forms.";

export const metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION, shareTitle: "Contact Seadrift and plan your party" });

const CRUMBS: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "Contact", path: PATH },
];

function jsonLd() {
  return graph([
    businessNode(),
    websiteNode,
    webPageNode({ path: PATH, name: TITLE, description: DESCRIPTION, type: "ContactPage", image: "/photos/bar.jpg" }),
    breadcrumbNode(PATH, CRUMBS),
  ]);
}

export default function ContactPage() {
  const { PHONE, TEL, EMAIL, ADDRESS, DIRECTIONS_URL, HOURS } = facts();
  return (
    <>
      <JsonLd data={jsonLd()} />
      <main id="main" className={`${styles.home} ${fontVariables}`}>
        <PageHero
          crumbs={CRUMBS}
          eyebrow="Contact & parties · Ormond Beach"
          title="Get in"
          accent="touch."
          intro={
            <>
              Planning a birthday, a watch party or a night out with the crew? Tell us about it and we&apos;ll get
              back to you. For anything today, calling is quickest.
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
          photo={bar}
          stats={[
            { label: "Open daily", value: HOURS.open },
            { label: "Phone", value: PHONE },
            { label: "Address", value: ADDRESS.street },
          ]}
        />

        <section className={styles.section} id="party" aria-labelledby="party-form-title">
          <div className="wrap">
            <SectionHead id="party-form-title" kick="Parties" title="Plan a" accent="party">
              <p>Birthdays, game days, work parties: send the details and a manager will be in touch.</p>
            </SectionHead>
            <div className={pages.contactGrid}>
              <div className={pages.formCard}>
                <h2>Party inquiry</h2>
                <p>The more you tell us, the better we can set it up.</p>
                <PartyForm />
              </div>
              <div className={pages.formCard} id="message">
                <h2>Send a message</h2>
                <p>
                  Questions, feedback or anything else. Or email{" "}
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                </p>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
