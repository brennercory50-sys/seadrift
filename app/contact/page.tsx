import { JsonLd } from "@/components/JsonLd";
import styles from "@/components/broadcast/broadcast.module.css";
import pages from "@/components/broadcast/pages.module.css";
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
  "Contact Seadrift Sports Bar & Grill in Ormond Beach by phone for questions and party inquiries. This website is a preview.";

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
  const { PHONE, TEL, ADDRESS, DIRECTIONS_URL, HOURS } = facts();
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
              Planning a birthday, watch party or night out? Please call the bar directly. This website preview does not accept inquiries.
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
              <p>Birthdays, game days and work parties: please call the bar to discuss your plans.</p>
            </SectionHead>
            <div className={pages.contactGrid}>
              <div className={pages.formCard}>
                <h2>Party inquiry</h2>
                <p>Online party inquiries are disabled during the website preview.</p>
                <a className={`${styles.btn} ${styles.btnTeal}`} href={TEL}>Please call {PHONE}</a>
              </div>
              <div className={pages.formCard} id="message">
                <h2>Questions or feedback</h2>
                <p>Online messages are disabled during the website preview.</p>
                <a className={`${styles.btn} ${styles.btnTeal}`} href={TEL}>Please call {PHONE}</a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
