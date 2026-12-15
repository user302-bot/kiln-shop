"use client";

import { useActionState } from "react";
import { login, type FormState } from "@/app/actions/admin";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, null);
  return (
    <form action={action} className="grid gap-3">
      <label className="label" htmlFor="password">Password</label>
      <input id="password" name="password" type="password" className="field" autoComplete="current-password" required autoFocus aria-invalid={state?.ok === false} />
      {state?.ok === false && <p className="err" role="alert">{state.message}</p>}
      <button className="btn" disabled={pending}>{pending ? "Checking…" : "Sign in"}</button>
    </form>
  );
}
