import type { Faq as FaqItem } from "@/lib/seo";
import pages from "./pages.module.css";

/**
 * Questions and answers as expanding rows. The same list feeds the
 * page's FAQ structured data, so what visitors read and what search
 * engines read always match.
 */
export function Faq({ faqs }: { faqs: FaqItem[] }) {
  return (
    <div className={pages.faq}>
      {faqs.map((faq, index) => (
        <details className={pages.faqItem} key={faq.q} open={index === 0}>
          <summary>
            <h3>{faq.q}</h3>
            <span className={pages.faqIcon} aria-hidden="true" />
          </summary>
          <p>{faq.a}</p>
        </details>
      ))}
    </div>
  );
}
