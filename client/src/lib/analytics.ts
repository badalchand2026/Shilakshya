import { API_URL } from "@/lib/api";

export type AnalyticsEventType = "PAGEVIEW" | "PAGE_LEAVE" | "PHONE_CLICK" | "EMAIL_CLICK" | "FORM_START" | "FORM_SUBMIT" | "OUTBOUND_CLICK";

type Extra = { path?: string; target?: string; durationMs?: number; scrollDepth?: number };

const memory: { visitor?: string; session?: string } = {};

const randomId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;

// A random visitor id (kept in the browser) and a session id (kept until the tab closes). Neither holds personal data.
function id(storage: "local" | "session", key: string, fallback: "visitor" | "session") {
  try {
    const store = storage === "local" ? window.localStorage : window.sessionStorage;
    let value = store.getItem(key);
    if (!value) {
      value = randomId();
      store.setItem(key, value);
    }
    return value;
  } catch {
    // storage blocked: keep an id for this page load only
    return (memory[fallback] ??= randomId());
  }
}

export const trackingAllowed = () =>
  typeof window !== "undefined" && navigator.doNotTrack !== "1" && !window.location.pathname.startsWith("/admin");

const device = () => (window.innerWidth < 768 ? "mobile" : window.innerWidth < 1100 ? "tablet" : "desktop");

/** Send one event to the backend. It never throws and never blocks the page. */
export function track(type: AnalyticsEventType, extra: Extra = {}) {
  if (!trackingAllowed()) return;
  try {
    let referrer = "";
    try {
      // only an outside site counts as a referrer
      if (document.referrer && new URL(document.referrer).origin !== window.location.origin) referrer = document.referrer.slice(0, 500);
    } catch {
      referrer = "";
    }
    const body = {
      type,
      visitorId: id("local", "shl-vid", "visitor"),
      sessionId: id("session", "shl-sid", "session"),
      path: (extra.path ?? window.location.pathname).slice(0, 500),
      device: device(),
      ...(type === "PAGEVIEW" && referrer && { referrer }),
      ...(extra.target && { target: extra.target.slice(0, 500) }),
      ...(extra.durationMs !== undefined && { durationMs: Math.round(extra.durationMs) }),
      ...(extra.scrollDepth !== undefined && { scrollDepth: Math.round(extra.scrollDepth) }),
    };
    void fetch(`${API_URL}/analytics/collect`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(() => undefined);
  } catch {
    // tracking must never break the website
  }
}
