"use client";

import { useState } from "react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/providers/AuthProvider";
import { Spinner } from "./ui";

/** Shows the admin sign-in card until an ADMIN is signed in. Children (the admin shell) render only for admins. */
export default function AdminGate({ children }: { children: React.ReactNode }) {
  const { user, status, login, logout } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (status === "loading") {
    return (
      <div className="adm-center">
        <Spinner />
      </div>
    );
  }

  if (user && user.role === "ADMIN") return <>{children}</>;

  const brand = (
    <div className="adm-brand" style={{ padding: 0 }}>
      <span className="adm-logo">S</span>
      <span>
        <b>Shilakshya</b>
        <small>Website manager</small>
      </span>
    </div>
  );

  if (user) {
    return (
      <div className="adm-center">
        <div className="adm-card adm-login">
          {brand}
          <h2>Admins only</h2>
          <p>
            You are signed in as {user.email}, which does not have access to the website manager. Sign in with an admin account instead.
          </p>
          <button type="button" className="adm-btn primary" style={{ width: "100%" }} onClick={() => logout()}>
            Sign out
          </button>
        </div>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err) {
      setError(err instanceof ApiError ? (err.status === 429 ? "Too many attempts. Please try again later." : err.message) : "Unable to reach the server.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-center">
      <form className="adm-card adm-login" onSubmit={submit} noValidate>
        {brand}
        <h2>Sign in</h2>
        <p>Enter your admin account to manage the website content.</p>
        {error && (
          <div className="adm-alert" role="alert" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}
        <div className="adm-field" style={{ marginBottom: 14 }}>
          <label htmlFor="adm-email">Email</label>
          <input id="adm-email" className="adm-input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="adm-field" style={{ marginBottom: 18 }}>
          <label htmlFor="adm-password">Password</label>
          <input id="adm-password" className="adm-input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button type="submit" className="adm-btn primary" style={{ width: "100%", height: 40 }} disabled={busy || !email || !password}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
