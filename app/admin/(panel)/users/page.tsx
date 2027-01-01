import styles from "@/components/admin/admin.module.css";
import { ActionForm, QuickAction } from "@/components/admin/ui";
import { listUsers, requireUser } from "@/lib/server/auth";
import { addUser, deleteUser } from "../../actions";

export default async function UsersPage() {
  const me = await requireUser("owner");
  const users = listUsers();
  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Logins</h1>
          <p className={styles.lede}>
            Give managers and staff their own login instead of sharing yours. Staff can post Tonight, specials, events,
            menu changes, photos and read messages. Only owners can change hours, the weekly schedule, bartenders,
            settings and logins.
          </p>
        </div>
      </div>

      <section className={styles.card}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Access</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role === "owner" ? "Owner" : "Staff"}</td>
                <td>
                  {user.id !== me.id && (
                    <QuickAction action={deleteUser} fields={{ id: user.id }} label="Remove" tone="danger" confirm={`Remove ${user.email}'s login?`} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={styles.card}>
        <h2>Add a login</h2>
        <ActionForm action={addUser} submit="Create login" resetOnSuccess>
          <div className={styles.grid2}>
            <label className={styles.field}>
              <span>Name</span>
              <input name="name" maxLength={60} required />
            </label>
            <label className={styles.field}>
              <span>Email</span>
              <input name="email" type="email" required autoComplete="off" />
            </label>
          </div>
          <div className={styles.grid2}>
            <label className={styles.field}>
              <span>Password</span>
              <input name="password" type="password" required minLength={10} autoComplete="new-password" />
              <small>At least 10 characters with a letter and a number. They can change it later.</small>
            </label>
            <label className={styles.field}>
              <span>Access</span>
              <select name="role" defaultValue="staff">
                <option value="staff">Staff</option>
                <option value="owner">Owner (everything)</option>
              </select>
            </label>
          </div>
        </ActionForm>
      </section>
    </>
  );
}
