import styles from "@/components/admin/admin.module.css";
import { ActionForm } from "@/components/admin/ui";
import { requireUser } from "@/lib/server/auth";
import { changeMyPassword } from "../../actions";

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Change password</h1>
          <p className={styles.lede}>Signed in as {user.email}. Changing it signs you out on every other device.</p>
        </div>
      </div>
      <section className={styles.card} style={{ maxWidth: 520 }}>
        <ActionForm action={changeMyPassword} submit="Change password" resetOnSuccess>
          <label className={styles.field}>
            <span>Current password</span>
            <input name="current" type="password" required autoComplete="current-password" />
          </label>
          <label className={styles.field}>
            <span>New password</span>
            <input name="next" type="password" required minLength={10} autoComplete="new-password" />
            <small>At least 10 characters with a letter and a number.</small>
          </label>
          <label className={styles.field}>
            <span>New password again</span>
            <input name="confirm" type="password" required minLength={10} autoComplete="new-password" />
          </label>
        </ActionForm>
      </section>
    </>
  );
}
