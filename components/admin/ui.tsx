"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import type { ActionState } from "@/lib/admin/form";
import styles from "./admin.module.css";

type Action = (state: ActionState, form: FormData) => Promise<ActionState>;

/**
 * A dashboard form: runs a server action, shows "Saving…" while it
 * works and a clear message when it's done or something's wrong.
 */
export function ActionForm({
  action,
  children,
  submit = "Save",
  className,
  resetOnSuccess = false,
  hideSubmit = false,
}: {
  action: Action;
  children: React.ReactNode;
  submit?: string;
  className?: string;
  resetOnSuccess?: boolean;
  hideSubmit?: boolean;
}) {
  const [state, run] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form ref={ref} action={run} className={className ?? styles.form}>
      {children}
      {(!hideSubmit || state) && (
        <div className={styles.row}>
          {!hideSubmit && <SubmitButton label={submit} />}
          {state && (
            <span className={styles.status} data-tone={state.ok ? "ok" : "error"} role={state.ok ? "status" : "alert"}>
              {state.message}
            </span>
          )}
        </div>
      )}
    </form>
  );
}

export function SubmitButton({ label = "Save", className }: { label?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className ?? styles.btn} disabled={pending}>
      {pending ? "Saving…" : label}
    </button>
  );
}

/**
 * A one-button form for quick changes (sold out, delete, move). Asks
 * first when `confirm` is set.
 */
export function QuickAction({
  action,
  fields,
  label,
  confirm,
  tone = "small",
  on,
}: {
  action: Action;
  fields: Record<string, string>;
  label: string;
  confirm?: string;
  tone?: "small" | "danger" | "ghost";
  on?: boolean;
}) {
  const [state, run] = useActionState(action, null);
  const className = tone === "danger" ? styles.btnDanger : tone === "ghost" ? styles.btnGhost : styles.btnSmall;
  return (
    <form
      action={run}
      onSubmit={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
      style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <QuickButton label={label} className={className} on={on} />
      {state && !state.ok && (
        <span className={styles.status} data-tone="error" role="alert">
          {state.message}
        </span>
      )}
    </form>
  );
}

function QuickButton({ label, className, on }: { label: string; className: string; on?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} data-on={on || undefined} aria-pressed={on}>
      {pending ? "…" : label}
    </button>
  );
}
