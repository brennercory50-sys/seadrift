"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";
import styles from "./admin.module.css";
import { SubmitButton } from "./ui";

export function LoginForm() {
  const [state, run] = useActionState(loginAction, null);
  return (
    <form action={run} className={styles.form}>
      <label className={styles.field}>
        <span>Email</span>
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className={styles.field}>
        <span>Password</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {state && !state.ok && (
        <p className={styles.status} data-tone="error" role="alert">
          {state.message}
        </p>
      )}
      <SubmitButton label="Sign in" />
    </form>
  );
}
