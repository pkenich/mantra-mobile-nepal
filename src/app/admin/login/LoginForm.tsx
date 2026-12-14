"use client";

import { useActionState } from "react";
import { Button, Field, Input } from "@/components/ds/primitives";
import { loginAction } from "../actions";
import s from "../admin.module.css";

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(loginAction, { error: false });
  return (
    <form action={action} className={s.login}>
      <h1 className={s.h1}>Sign in</h1>
      {!configured ? <p className={s.error}>Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET (32+ characters) on the server first.</p> : null}
      <Field id="pw" label="Admin password">
        <Input id="pw" name="password" type="password" autoComplete="current-password" required autoFocus />
      </Field>
      {state.error ? (
        <p className={s.error} role="alert">
          Wrong password.
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        Sign in
      </Button>
    </form>
  );
}
