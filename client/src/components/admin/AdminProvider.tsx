"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { resourceByKey } from "@/lib/admin/resources";

type Theme = "auto" | "light" | "dark";
type Toast = { id: number; text: string; error?: boolean };

type AdminContextValue = {
  toast: (text: string, error?: boolean) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  /** Item counts shown in the sidebar, by section key ("services", "inquiries" = new inquiries, "users" …). */
  counts: Record<string, number | null>;
  /** Reload the counts for some sections (or all of them). Safe to call after saving or deleting. */
  refreshCounts: (keys?: string[]) => void;
};

const AdminContext = createContext<AdminContextValue | null>(null);
const STORAGE_KEY = "shl-admin-theme";

// where each sidebar count comes from
const countSources: Record<string, { path: string; pick: (data: unknown) => number }> = {
  inquiries: { path: "/contact/admin?status=NEW&limit=1", pick: (d) => (d as { pagination: { totalInquiries: number } }).pagination.totalInquiries },
  "seo-approvals": { path: "/seo/admin/queue", pick: (d) => (d as { posts: { status: string }[] }).posts.filter((p) => p.status === "PENDING").length },
  "media-library": { path: "/media-library/admin?limit=1", pick: (d) => (d as { pagination: { total: number } }).pagination.total },
  "page-text": { path: "/site/admin", pick: (d) => Object.keys((d as { texts: Record<string, string> }).texts ?? {}).length },
  users: { path: "/users/admin?limit=1", pick: (d) => (d as { pagination: { totalUsers: number } }).pagination.totalUsers },
};
export const COUNTED_RESOURCES = [
  "services", "why-choose-us", "process-steps", "statistics", "team-members", "testimonials", "media-coverage",
  "projects", "project-categories", "gallery", "gallery-categories", "blogs", "blog-categories", "blog-tags", "backlinks",
];

async function fetchCount(key: string): Promise<number | null> {
  try {
    const source = countSources[key];
    if (source) return source.pick((await api<unknown>(source.path)).data);
    const resource = resourceByKey(key);
    if (!resource) return null;
    const env = await api<unknown>(resource.paged === "server" ? `${resource.endpoint}?limit=1` : resource.endpoint);
    return resource.parse(env).total;
  } catch {
    return null;
  }
}

/** Toast messages, the light / dark / auto theme and the sidebar counts for the whole admin. */
export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [theme, setThemeState] = useState<Theme>("auto");
  const [counts, setCounts] = useState<Record<string, number | null>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") setThemeState(saved);
    } catch {
      // storage can be blocked; the default (auto) is fine
    }
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    try {
      if (next === "auto") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const toast = useCallback((text: string, error = false) => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { id, text, error }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), error ? 6000 : 3200);
  }, []);

  const refreshCounts = useCallback((keys?: string[]) => {
    const wanted = keys ?? [...COUNTED_RESOURCES, "inquiries", "users", "seo-approvals", "media-library", "page-text"];
    wanted.forEach((key) => {
      void fetchCount(key).then((n) => setCounts((c) => ({ ...c, [key]: n })));
    });
  }, []);

  const value = useMemo(() => ({ toast, theme, setTheme, counts, refreshCounts }), [toast, theme, setTheme, counts, refreshCounts]);

  return (
    <AdminContext.Provider value={value}>
      <div className="adm" data-theme={theme === "auto" ? undefined : theme}>
        {children}
        <div className="adm-toasts" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`adm-toast${t.error ? " err" : ""}`}>
              {t.text}
            </div>
          ))}
        </div>
      </div>
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminProvider>");
  return ctx;
}
