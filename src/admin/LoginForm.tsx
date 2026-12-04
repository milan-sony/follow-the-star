"use client";

import { useActionState } from "react";
import { signIn, type SignInResult } from "@/app/admin/actions";
import a from "./admin.module.css";

export default function LoginForm() {
  const [state, action, pending] = useActionState<SignInResult | null, FormData>(signIn, null);
  return (
    <form action={action} className={a.login} aria-labelledby="login-title" data-testid="admin-login">
      <h1 id="login-title" className={a.h1}>
        Admin sign in
      </h1>
      <p className={a.lead} style={{ margin: 0 }}>
        For moderators of the wishing sky.
      </p>
      <label className={a.field}>
        Email
        <input className={a.input} name="email" type="email" autoComplete="username" defaultValue={state?.email ?? ""} key={state?.email ?? ""} required maxLength={200} data-testid="admin-email" />
      </label>
      <label className={a.field}>
        Password
        <input className={a.input} name="password" type="password" autoComplete="current-password" required maxLength={200} data-testid="admin-password" />
      </label>
      {state && !state.ok && (
        <p className={a.err} role="alert" data-testid="admin-login-error">
          {state.message}
        </p>
      )}
      <button type="submit" className={a.btn} disabled={pending} data-testid="admin-submit">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
