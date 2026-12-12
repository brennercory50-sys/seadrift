import styles from "@/components/admin/admin.module.css";
import { MenuEditor } from "@/components/admin/MenuEditor";
import { requireUser } from "@/lib/server/auth";
import { getDrinks } from "@/lib/server/content";

export default async function DrinksAdminPage() {
  await requireUser();
  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Drinks menu</h1>
          <p className={styles.lede}>
            Update what&apos;s pouring and what it costs. Mark a keg &quot;Sold out&quot; when it kicks, and switch it
            back on when the new one&apos;s tapped.
          </p>
        </div>
      </div>
      <p className={styles.notice}>
        <strong>Please check these prices.</strong> The drinks list was set up with sample prices while the site was
        being built. Update each one to the bar&apos;s real price, or hide what you don&apos;t pour.
      </p>
      <MenuEditor kind="drinks" sections={getDrinks()} />
    </>
  );
}
