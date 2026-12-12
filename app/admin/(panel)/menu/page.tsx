import styles from "@/components/admin/admin.module.css";
import { MenuEditor } from "@/components/admin/MenuEditor";
import { requireUser } from "@/lib/server/auth";
import { getMenu } from "@/lib/server/content";

export default async function MenuAdminPage() {
  await requireUser();
  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Food menu</h1>
          <p className={styles.lede}>
            Tap a section to open it. &quot;Sold out&quot; works in one tap and greys the item out on the website (it
            can&apos;t be added to an order). Tap the item&apos;s Edit link to change its price or description.
            Changes show on the website straight away.
          </p>
        </div>
      </div>
      <MenuEditor kind="menu" sections={getMenu()} />
    </>
  );
}
