"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import { resourceByKey } from "@/lib/admin/resources";
import type { RangeId } from "@/lib/admin/ranges";
import { useAuth } from "@/providers/AuthProvider";
import { useAdmin } from "../AdminProvider";
import { AnalyticsCards, RangeTabs, useSummary } from "../analytics";
import { Badge, Empty, Spinner, formatDateTime } from "../ui";
import { INQUIRY_STATUS } from "./Inquiries";

type Recent = { id: string; fullName: string; serviceRequired: string; projectType: string; status: string; createdAt: string };

const hiddenOf = async (key: string): Promise<number> => {
  const r = resourceByKey(key);
  if (!r) return 0;
  try {
    if (key === "blogs") return r.parse(await api<unknown>("/blogs/admin?status=DRAFT&limit=1")).total;
    if (r.paged === "server") return r.parse(await api<unknown>(`${r.endpoint}?isPublished=false&limit=1`)).total;
    return r.parse(await api<unknown>(r.endpoint)).rows.filter((x) => x.isPublished === false).length;
  } catch {
    return 0;
  }
};

/** Overview: visitor numbers for a chosen period, a summary of the content, and the newest leads. */
export default function Dashboard() {
  const { user } = useAuth();
  const { counts, refreshCounts } = useAdmin();
  const [range, setRange] = useState<RangeId>("7");
  const summary = useSummary(range);
  const [hidden, setHidden] = useState<Record<string, number> | null>(null);
  const [recent, setRecent] = useState<Recent[] | null>(null);
  const [loadedAt, setLoadedAt] = useState(Date.now());
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    const keys = ["services", "projects", "gallery", "blogs", "team-members", "testimonials", "media-coverage"];
    const [hid, latest] = await Promise.all([
      Promise.all(keys.map(async (k) => [k, await hiddenOf(k)] as const)),
      api<{ inquiries: Recent[] }>("/contact/admin?limit=5").then((e) => e.data.inquiries).catch(() => []),
    ]);
    setHidden(Object.fromEntries(hid));
    setRecent(latest);
    setLoadedAt(Date.now());
    setBusy(false);
    refreshCounts();
  }, [refreshCounts]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const unpublished = hidden ? Object.values(hidden).reduce((a, c) => a + c, 0) : null;
  const minutes = Math.floor((now - loadedAt) / 60_000);
  const updated = minutes < 1 ? "Updated just now" : minutes === 1 ? "Updated 1 minute ago" : `Updated ${minutes} minutes ago`;

  const content = [
    { label: "Services", key: "services", href: "/admin/services" },
    { label: "Projects", key: "projects", href: "/admin/projects" },
    { label: "Gallery photos", key: "gallery", href: "/admin/gallery" },
    { label: "Blog posts", key: "blogs", href: "/admin/blogs", word: "draft" },
    { label: "Team members", key: "team-members", href: "/admin/team-members" },
    { label: "Testimonials", key: "testimonials", href: "/admin/testimonials" },
    { label: "Media stories", key: "media-coverage", href: "/admin/media-coverage" },
  ];

  return (
    <>
      <div className="adm-head">
        <div style={{ flex: 1, minWidth: 220 }}>
          <h2>Dashboard</h2>
          <p>{user ? `Welcome back, ${user.fullName.split(" ")[0]}. ` : ""}A quick look at how your website is doing.</p>
        </div>
        <div style={{ textAlign: "right" }}>
          {unpublished === null ? (
            <Spinner />
          ) : unpublished === 0 ? (
            <Badge tone="ok">Everything is published</Badge>
          ) : (
            <Badge tone="warn">{unpublished} item{unpublished === 1 ? "" : "s"} not published</Badge>
          )}
          <div style={{ marginTop: 6, color: "var(--muted)", fontSize: 12.5, display: "flex", gap: 6, alignItems: "center", justifyContent: "flex-end" }}>
            {updated}
            <button type="button" className="adm-btn ghost icon sm" onClick={() => { void load(); void summary.reload(); }} disabled={busy} aria-label="Refresh">
              <RefreshCw style={busy ? { animation: "adm-rot 0.8s linear infinite" } : undefined} />
            </button>
          </div>
        </div>
      </div>

      <RangeTabs range={range} onChange={setRange} />
      {summary.error ? <div className="adm-alert" role="alert">{summary.error}</div> : <AnalyticsCards data={summary.data} />}

      <h3 style={{ marginTop: 28, marginBottom: 12, fontSize: 15, fontWeight: 650 }}>Your content</h3>
      <div className="adm-grid adm-stats">
        {content.map((c) => {
          const n = counts[c.key];
          const h = hidden?.[c.key] ?? 0;
          return (
            <Link key={c.key} href={c.href} className="adm-card adm-stat">
              <small>{c.label}</small>
              <b>{typeof n === "number" ? n : "—"}</b>
              <span style={h ? { color: "var(--warn)", fontWeight: 600 } : undefined}>
                {hidden === null ? " " : h ? (c.word ? `${h} ${c.word}${h === 1 ? "" : "s"}` : `${h} hidden`) : c.word ? "No drafts" : "All published"}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="adm-grid adm-two" style={{ marginTop: 24 }}>
        <section className="adm-card">
          <div className="adm-sec-h">
            Latest leads
            <Link href="/admin/leads" className="adm-btn sm">View all</Link>
          </div>
          {recent === null ? (
            <div style={{ padding: 24, textAlign: "center" }}><Spinner /></div>
          ) : recent.length === 0 ? (
            <Empty title="No leads yet">Messages from the contact and quote forms will appear here.</Empty>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <tbody>
                  {recent.map((q) => {
                    const status = INQUIRY_STATUS[q.status] ?? INQUIRY_STATUS.NEW;
                    return (
                      <tr key={q.id}>
                        <td>
                          <span className="t">{q.fullName}</span>
                          <span className="s">{q.serviceRequired} · {q.projectType}</span>
                        </td>
                        <td style={{ color: "var(--muted)", whiteSpace: "nowrap" }}>{formatDateTime(q.createdAt)}</td>
                        <td><Badge tone={status.tone}>{status.label}</Badge></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="adm-card adm-card-pad">
          <b style={{ display: "block", marginBottom: 12 }}>Quick actions</b>
          <div style={{ display: "grid", gap: 8 }}>
            <Link className="adm-btn" href="/admin/blogs">Write a blog post</Link>
            <Link className="adm-btn" href="/admin/projects">Add a project</Link>
            <Link className="adm-btn" href="/admin/media-library">Upload images</Link>
            <Link className="adm-btn" href="/admin/seo-approvals">Review SEO posts</Link>
            <Link className="adm-btn" href="/" target="_blank">Open the website</Link>
          </div>
        </section>
      </div>
    </>
  );
}
