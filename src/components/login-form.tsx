"use client";
import { useActionState } from "react";
import { login } from "@/app/login/actions";
export function LoginForm({ available }: { available: boolean }) {
  const [state, action, pending] = useActionState(login, { error: "" });
  return (
    <form action={action} aria-busy={pending}>
      {!available && (
        <div className="notice">
          <strong>Member access is coming.</strong>
          <span>Sign-in will open when member accounts are available.</span>
        </div>
      )}
      <div className="field">
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
        />
      </div>
      <div className="field" style={{ marginTop: 20 }}>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={512}
        />
      </div>
      {state.error && (
        <p className="form-status error" role="alert">
          {state.error}
        </p>
      )}
      <button
        className="button"
        style={{ marginTop: 25 }}
        disabled={!available || pending}
      >
        {pending ? "Signing in…" : "Member sign in ↗"}
      </button>
      <p className="fine-print" style={{ marginTop: 20 }}>
        Accounts will be provided through the academy. If you need help with
        access, use the contact page once online inquiries open.
      </p>
    </form>
  );
}
