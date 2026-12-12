import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import styles from "@/components/admin/admin.module.css";
import { LoginForm } from "@/components/admin/LoginForm";
import { currentUser, ensureOwner } from "@/lib/server/auth";
import logo from "@/public/brand/seadrift-logo-on-dark.png";

export const metadata: Metadata = {
  title: { absolute: "Sign in · Seadrift dashboard" },
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  if (await currentUser()) redirect("/admin");
  const ready = await ensureOwner();
  return (
    <main id="main" className={styles.loginWrap}>
      <div className={styles.login}>
        <Image src={logo} alt="Seadrift Sports Bar & Grill" sizes="180px" />
        <h1>Owner dashboard</h1>
        {ready ? (
          <LoginForm />
        ) : (
          <p className={styles.notice}>
            <strong>No login yet.</strong> Set <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD</code> (10+
            characters) in Railway&apos;s variables, then reload this page.
          </p>
        )}
      </div>
    </main>
  );
}
