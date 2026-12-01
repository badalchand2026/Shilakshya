"use client";

import { useState } from "react";
import { ApiError } from "@/lib/api";
import { authService } from "@/services/auth.service";
import { useAuth } from "@/providers/AuthProvider";
import { useAdmin } from "../AdminProvider";

/** The signed-in admin's own details: name, password and how the admin looks. */
export default function Settings() {
  const { user, setUser, logout } = useAuth();
  const { toast, theme, setTheme } = useAdmin();

  const [name, setName] = useState(user?.fullName ?? "");
  const [nameError, setNameError] = useState("");
  const [savingName, setSavingName] = useState(false);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwError, setPwError] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  const saveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameError("");
    if (name.trim().length < 2) return setNameError("Please enter at least 2 characters.");
    setSavingName(true);
    try {
      const { data } = await authService.updateProfile(name.trim());
      setUser({ ...user!, ...data.user });
      toast("Name updated");
    } catch (err) {
      setNameError(err instanceof ApiError ? err.message : "Unable to reach the server.");
    } finally {
      setSavingName(false);
    }
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError("");
    if (next.length < 8) return setPwError("The new password must be at least 8 characters.");
    if (next !== confirm) return setPwError("The two new passwords do not match.");
    if (next === current) return setPwError("The new password must be different from the current one.");
    setSavingPw(true);
    try {
      await authService.changePassword(current, next);
      toast("Password changed. Please sign in again.");
      await logout();
    } catch (err) {
      setPwError(err instanceof ApiError ? err.message : "Unable to reach the server.");
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <>
      <div className="adm-head">
        <div>
          <h2>Settings</h2>
          <p>Your account and how the manager looks.</p>
        </div>
      </div>

      <div style={{ display: "grid", gap: 18, maxWidth: 640 }}>
        <form className="adm-card adm-card-pad" onSubmit={saveName} noValidate>
          <b style={{ display: "block", marginBottom: 14 }}>Profile</b>
          <div className="adm-field" style={{ marginBottom: 14 }}>
            <label htmlFor="set-email">Email</label>
            <input id="set-email" className="adm-input" value={user?.email ?? ""} disabled />
            <span className="adm-help">The email cannot be changed here.</span>
          </div>
          <div className="adm-field" style={{ marginBottom: 14 }}>
            <label htmlFor="set-name">Full name</label>
            <input id="set-name" className="adm-input" value={name} onChange={(e) => setName(e.target.value)} />
            {nameError && <span className="adm-err" role="alert">{nameError}</span>}
          </div>
          <button type="submit" className="adm-btn primary" disabled={savingName || name.trim() === user?.fullName}>
            {savingName ? "Saving…" : "Save name"}
          </button>
        </form>

        <form className="adm-card adm-card-pad" onSubmit={savePassword} noValidate>
          <b style={{ display: "block", marginBottom: 4 }}>Change password</b>
          <p className="adm-help" style={{ margin: "0 0 14px" }}>You will be signed out afterwards and asked to sign in with the new password.</p>
          {pwError && <div className="adm-alert" role="alert" style={{ marginBottom: 14 }}>{pwError}</div>}
          <div className="adm-field" style={{ marginBottom: 14 }}>
            <label htmlFor="set-current">Current password</label>
            <input id="set-current" className="adm-input" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
          </div>
          <div className="adm-form" style={{ marginBottom: 16 }}>
            <div className="adm-field">
              <label htmlFor="set-new">New password</label>
              <input id="set-new" className="adm-input" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
            </div>
            <div className="adm-field">
              <label htmlFor="set-confirm">Repeat new password</label>
              <input id="set-confirm" className="adm-input" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
          </div>
          <button type="submit" className="adm-btn primary" disabled={savingPw || !current || !next || !confirm}>
            {savingPw ? "Changing…" : "Change password"}
          </button>
        </form>

        <section className="adm-card adm-card-pad">
          <b style={{ display: "block", marginBottom: 12 }}>Appearance</b>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} role="radiogroup" aria-label="Theme">
            {(["auto", "light", "dark"] as const).map((t) => (
              <button key={t} type="button" role="radio" aria-checked={theme === t} className={`adm-btn${theme === t ? " primary" : ""}`} onClick={() => setTheme(t)}>
                {t === "auto" ? "Match my device" : t === "light" ? "Light" : "Dark"}
              </button>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
