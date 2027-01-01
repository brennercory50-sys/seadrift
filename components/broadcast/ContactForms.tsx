"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { sendMessage, sendPartyInquiry } from "@/app/contact/actions";
import type { ActionState } from "@/lib/admin/form";
import styles from "./broadcast.module.css";
import pages from "./pages.module.css";

type Action = (state: ActionState, form: FormData) => Promise<ActionState>;

function Send({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={`${styles.btn} ${styles.btnTeal}`} disabled={pending}>
      {pending ? "Sending…" : label}
    </button>
  );
}

function Shell({ action, label, children }: { action: Action; label: string; children: React.ReactNode }) {
  const [state, run] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  const started = useRef<HTMLInputElement>(null);
  const requestId = useRef<HTMLInputElement>(null);
  const token = useRef("");

  // Stamped once the page is live in a browser; bots posting straight away are dropped.
  useEffect(() => {
    if (started.current) started.current.value = String(Date.now());
    if (!token.current) token.current = crypto.randomUUID();
    if (requestId.current) requestId.current.value = token.current;
  }, []);
  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      ref.current?.reset();
      token.current = crypto.randomUUID();
    }
    // Keep the request identity across retries; only successful submissions rotate it.
    if (started.current) started.current.value = String(Date.now() - 3000);
    if (requestId.current) requestId.current.value = token.current;
  }, [state]);

  return (
    <form ref={ref} action={run} className={pages.form}>
      <input ref={started} type="hidden" name="started" defaultValue="" />
      <input ref={requestId} type="hidden" name="requestId" defaultValue="" />
      <div className={pages.trap} aria-hidden="true">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {children}
      <div className={pages.formFoot}>
        <Send label={label} />
        {state && (
          <p className={pages.formStatus} data-tone={state.ok ? "ok" : "error"} role={state.ok ? "status" : "alert"}>
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className={pages.field}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function PartyForm() {
  return (
    <Shell action={sendPartyInquiry} label="Send party inquiry">
      <div className={pages.formRow}>
        <Field label="Your name">
          <input name="name" required maxLength={80} autoComplete="name" />
        </Field>
        <Field label="Phone">
          <input name="phone" type="tel" maxLength={30} autoComplete="tel" />
        </Field>
      </div>
      <Field label="Email">
        <input name="email" type="email" required autoComplete="email" />
      </Field>
      <div className={pages.formRow}>
        <Field label="Date">
          <input name="eventDate" type="date" />
        </Field>
        <Field label="Guests">
          <input name="guests" inputMode="numeric" maxLength={20} placeholder="About how many?" />
        </Field>
      </div>
      <Field label="Occasion">
        <select name="eventType" defaultValue="">
          <option value="">Choose one</option>
          <option>Birthday</option>
          <option>Game-day watch party</option>
          <option>Work party</option>
          <option>Celebration</option>
          <option>Other</option>
        </select>
      </Field>
      <Field label="Anything else?">
        <textarea name="message" maxLength={2000} rows={4} placeholder="Food, drinks, the game you want on..." />
      </Field>
    </Shell>
  );
}

export function ContactForm() {
  return (
    <Shell action={sendMessage} label="Send message">
      <div className={pages.formRow}>
        <Field label="Your name">
          <input name="name" required maxLength={80} autoComplete="name" />
        </Field>
        <Field label="Phone (optional)">
          <input name="phone" type="tel" maxLength={30} autoComplete="tel" />
        </Field>
      </div>
      <Field label="Email">
        <input name="email" type="email" required autoComplete="email" />
      </Field>
      <Field label="Message">
        <textarea name="message" required maxLength={2000} rows={5} />
      </Field>
    </Shell>
  );
}
