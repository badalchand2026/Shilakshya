"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track, trackingAllowed } from "@/lib/analytics";
import { useAuth } from "@/providers/AuthProvider";

/**
 * Reports visits to the admin's Analytics: each page view, how long the page was open and how far it was scrolled,
 * phone / email / outbound link clicks, and the start of a form. Signed-in admins and visitors who send "Do Not Track" are skipped.
 */
export default function Tracker() {
  const pathname = usePathname();
  const { isAdmin, status } = useAuth();
  const skip = status === "loading" || isAdmin;

  // page views, time on page and scroll depth
  useEffect(() => {
    if (skip || !trackingAllowed()) return;
    const path = pathname;
    const started = Date.now();
    let maxScroll = 0;
    let left = false;

    const measure = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      maxScroll = Math.max(maxScroll, scrollable <= 0 ? 100 : Math.min(100, ((window.scrollY + window.innerHeight) / doc.scrollHeight) * 100));
    };
    const leave = () => {
      if (left) return;
      left = true;
      track("PAGE_LEAVE", { path, durationMs: Date.now() - started, scrollDepth: maxScroll });
    };
    const onHide = () => document.visibilityState === "hidden" && leave();

    track("PAGEVIEW", { path });
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("scroll", measure);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, [pathname, skip]);

  // clicks on phone numbers, e-mail addresses and links to other sites; and the first time a form is used
  useEffect(() => {
    if (skip || !trackingAllowed()) return;

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      if (/^tel:/i.test(href)) track("PHONE_CLICK", { target: href.replace(/^tel:/i, "") });
      else if (/^mailto:/i.test(href)) track("EMAIL_CLICK", { target: href.replace(/^mailto:/i, "").split("?")[0] });
      else if (/^https?:\/\//i.test(href)) {
        try {
          const url = new URL(href);
          if (url.origin !== window.location.origin) track("OUTBOUND_CLICK", { target: `${url.hostname}${url.pathname}` });
        } catch {
          // ignore malformed links
        }
      }
    };

    const started = new WeakSet<Element>();
    const onFocus = (e: FocusEvent) => {
      const form = (e.target as Element | null)?.closest?.("form[data-track-form]");
      if (!form || started.has(form)) return;
      started.add(form);
      track("FORM_START", { target: form.getAttribute("data-track-form") ?? "form" });
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("focusin", onFocus);
    };
  }, [skip, pathname]);

  return null;
}
