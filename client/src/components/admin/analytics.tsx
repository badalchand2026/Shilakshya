"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Clock, ExternalLink, Eye, FileText, Inbox, Mail, Phone, UserRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ApiError, api } from "@/lib/api";
import { bounds, ranges, rangeLabel, type RangeId } from "@/lib/admin/ranges";
import { Spinner } from "./ui";

export type Metrics = {
  visitors: number; sessions: number; pageviews: number; pagesPerSession: number; avgTimeSec: number; avgScrollDepth: number;
  phoneClicks: number; emailClicks: number; formStarts: number; formSubmits: number; outboundClicks: number; enquiries: number; leadRate: number;
};
export type PeriodInquiry = {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  source: string | null;
  isManual: boolean;
  serviceRequired: string;
  projectType: string;
  projectDetails: string;
  status: string;
  createdAt: string;
};
export type Summary = {
  current: Metrics;
  previous: Metrics;
  series: Record<"visitors" | "pageviews" | "enquiries" | "avgTimeSec" | "phoneClicks" | "emailClicks" | "formStarts" | "outboundClicks", number[]>;
  topPages: { label: string; value: number }[];
  sources: { label: string; value: number }[];
  devices: { label: string; value: number }[];
  topTargets: { label: string; value: number }[];
  entryPages: { label: string; value: number }[];
  /** One row per day of the period; `start` is that day's local midnight. */
  daily: { start: string; visitors: number; sessions: number; pageviews: number; enquiries: number }[];
  inquiries: PeriodInquiry[];
  lastEventAt: string | null;
  truncated: boolean;
};

/** Loads the visitor numbers for a period from the backend. */
export function useSummary(range: RangeId) {
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const b = bounds(range);
      const q = new URLSearchParams({ from: new Date(b.start).toISOString(), to: new Date(b.end).toISOString(), buckets: String(b.buckets) });
      const env = await api<Summary>(`/analytics/admin/summary?${q}`);
      setData(env.data);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, error, loading, reload: load };
}

export function RangeTabs({ range, onChange }: { range: RangeId; onChange: (r: RangeId) => void }) {
  return (
    <div className="adm-bar" style={{ gap: 14 }}>
      <div className="adm-seg-tabs" role="tablist" aria-label="Period">
        {ranges.map((r) => (
          <button key={r.id} type="button" role="tab" aria-selected={range === r.id} onClick={() => onChange(r.id)}>
            {r.label}
          </button>
        ))}
      </div>
      <span style={{ color: "var(--muted)", fontSize: 13.5 }}>{rangeLabel(range)}</span>
    </div>
  );
}

export function Sparkline({ data, color }: { data: number[]; color: string }) {
  const w = 300;
  const h = 46;
  const max = Math.max(...data, 1);
  const step = data.length > 1 ? w / (data.length - 1) : w;
  const pts = data.map((v, i) => [i * step, h - 4 - (v / max) * (h - 10)] as const);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none" aria-hidden style={{ display: "block", marginTop: 10 }}>
      <polygon points={`0,${h} ${line} ${w},${h}`} fill={color} opacity="0.1" />
      <polyline points={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Delta({ current, previous, invert }: { current: number; previous: number; invert?: boolean }) {
  let text: string;
  let color = "var(--muted)";
  if (previous === 0) {
    text = current > 0 ? "new" : "0%";
    if (current > 0) color = "var(--ok)";
  } else {
    const pct = ((current - previous) / previous) * 100;
    text = `${pct > 0 ? "+" : ""}${pct.toFixed(1).replace(/\.0$/, "")}%`;
    const good = invert ? pct < 0 : pct > 0;
    const bad = invert ? pct > 0 : pct < 0;
    color = good ? "var(--ok)" : bad ? "var(--danger)" : "var(--muted)";
  }
  return (
    <span style={{ color, fontSize: 12.5, fontWeight: 700, marginLeft: 8 }} title="Compared with the previous period of the same length">
      {text}
    </span>
  );
}

export function StatCard({ label, value, icon: Icon, hint, current, previous, spark, color, href }: { label: string; value: number | string; icon: LucideIcon; hint: string; current?: number; previous?: number; spark?: number[]; color?: string; href?: string }) {
  const body = (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "var(--muted)", fontWeight: 600 }}>
        {label}
        <Icon style={{ width: 17, height: 17, opacity: 0.7 }} aria-hidden />
      </div>
      <div style={{ display: "flex", alignItems: "baseline", marginTop: 6 }}>
        <b style={{ fontSize: 32, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{value}</b>
        {current !== undefined && previous !== undefined && <Delta current={current} previous={previous} />}
      </div>
      {spark && <Sparkline data={spark} color={color ?? "var(--brand)"} />}
      <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 13 }}>{hint}</div>
    </>
  );
  return href ? (
    <Link href={href} className="adm-card adm-stat">{body}</Link>
  ) : (
    <div className="adm-card adm-stat">{body}</div>
  );
}

export const formatDuration = (sec: number) => (sec < 60 ? `${sec}s` : `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, "0")}s`);

/** The eight headline numbers, each with a trend line and the change since the previous period. */
export function AnalyticsCards({ data }: { data: Summary | null }) {
  const c = data?.current;
  const p = data?.previous;
  const s = data?.series;
  const v = (n: number | undefined) => (n === undefined ? "—" : n);
  return (
    <div className="adm-grid adm-stats-lg">
      <StatCard label="Visitors" icon={UserRound} value={v(c?.visitors)} current={c?.visitors} previous={p?.visitors} spark={s?.visitors} color="var(--ok)" hint={c ? `${c.sessions} sessions · ${c.pageviews} pageviews` : " "} />
      <StatCard label="Pageviews" icon={Eye} value={v(c?.pageviews)} current={c?.pageviews} previous={p?.pageviews} spark={s?.pageviews} color="var(--brand)" hint={c ? `${c.pagesPerSession} pages per session` : " "} />
      <StatCard label="Enquiries" icon={Inbox} value={v(c?.enquiries)} current={c?.enquiries} previous={p?.enquiries} spark={s?.enquiries} color="var(--gold)" href="/admin/leads" hint={c ? `${c.leadRate}% of sessions became a lead` : " "} />
      <StatCard label="Avg. time on page" icon={Clock} value={c ? formatDuration(c.avgTimeSec) : "—"} current={c?.avgTimeSec} previous={p?.avgTimeSec} spark={s?.avgTimeSec} color="var(--brand)" hint={c ? `Average scroll depth ${c.avgScrollDepth}%` : " "} />
      <StatCard label="Phone clicks" icon={Phone} value={v(c?.phoneClicks)} current={c?.phoneClicks} previous={p?.phoneClicks} spark={s?.phoneClicks} color="#c04b8e" hint="Tapped a phone number" />
      <StatCard label="Email clicks" icon={Mail} value={v(c?.emailClicks)} current={c?.emailClicks} previous={p?.emailClicks} spark={s?.emailClicks} color="#3b82c4" hint="Tapped an email address" />
      <StatCard label="Forms started" icon={FileText} value={v(c?.formStarts)} current={c?.formStarts} previous={p?.formStarts} spark={s?.formStarts} color="#d97706" hint={c ? `${c.formSubmits} reached submit` : " "} />
      <StatCard label="Outbound clicks" icon={ExternalLink} value={v(c?.outboundClicks)} current={c?.outboundClicks} previous={p?.outboundClicks} spark={s?.outboundClicks} color="var(--muted)" hint="Left for another site" />
    </div>
  );
}

/* ------------------------------------------------------------------ charts (plain SVG, no library) */
// the same colours the live admin uses for its charts
export const PALETTE = ["#0b6b53", "#2f7fd1", "#c9a227", "#8b5cf6", "#e07a3f", "#d2517a", "#3aa6a0", "#7b8794"];

export function compact(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n < 10_000_000 ? 1 : 0).replace(/\.0$/, "")}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(n < 10_000 ? 1 : 0).replace(/\.0$/, "")}K`;
  return String(n);
}
const pct = (v: number, total: number) => (total > 0 ? Math.round((v / total) * 1000) / 10 : 0);

/** Daily lines with a grid, axis labels and a legend. */
export function LineChart({ labels, series, alt }: { labels: string[]; series: { name: string; color: string; values: number[] }[]; alt: string }) {
  const W = 760;
  const H = 220;
  const PADL = 42;
  const PADB = 26;
  const PADT = 10;
  const PADR = 22;
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const step = Math.pow(10, Math.floor(Math.log10(max)));
  const nice = Math.ceil(max / step) * step || 1;
  const n = labels.length;
  const x = (i: number) => PADL + (n <= 1 ? 0 : (i / (n - 1)) * (W - PADL - PADR));
  const y = (v: number) => PADT + (1 - v / nice) * (H - PADT - PADB);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(nice * f)).filter((v, i, a) => a.indexOf(v) === i);
  const every = Math.max(1, Math.ceil(n / 7));

  return (
    <>
      <div className="an-scroll">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", minWidth: 480 }} role="img" aria-label={alt}>
          {ticks.map((t) => (
            <g key={`t${t}`}>
              <line x1={PADL} y1={y(t)} x2={W - PADR} y2={y(t)} stroke="var(--line)" strokeWidth="1" />
              <text x={PADL - 8} y={y(t) + 4} textAnchor="end" fontSize="10.5" fill="var(--muted)">{compact(t)}</text>
            </g>
          ))}
          {labels.map((l, i) =>
            i % every && i !== n - 1 ? null : (
              <text key={`x${i}`} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10.5" fill="var(--muted)">{l}</text>
            ),
          )}
          {series.map((s) =>
            s.values.length === 0 ? null : (
              <path key={s.name} d={s.values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ")} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            ),
          )}
          {n === 1 && series.map((s) => <circle key={`p${s.name}`} cx={x(0)} cy={y(s.values[0])} r="3.5" fill={s.color} />)}
        </svg>
      </div>
      <div className="an-legend">
        {series.map((s) => (
          <span key={s.name}>
            <i style={{ background: s.color }} />
            {s.name}
          </span>
        ))}
      </div>
    </>
  );
}

/** A colour-coded share bar with a row (count and percentage) for each item. */
export function Breakdown({ rows, empty = "Nothing recorded yet." }: { rows: { label: string; value: number; title?: string }[]; empty?: string }) {
  const total = rows.reduce((a, r) => a + r.value, 0);
  if (!total) return <div className="an-empty">{empty}</div>;
  return (
    <div>
      <div className="an-share">
        {rows.map((r, i) => (
          <span key={r.label} title={r.label} style={{ width: `${pct(r.value, total)}%`, background: PALETTE[i % PALETTE.length] }} />
        ))}
      </div>
      <div className="an-rows">
        {rows.map((r, i) => (
          <div className="an-row" key={r.label}>
            <span className="dot" style={{ background: PALETTE[i % PALETTE.length] }} />
            <span className="lb" title={r.label}>
              {r.label}
              {r.title && <small>{r.title}</small>}
            </span>
            <span className="n">{compact(r.value)}</span>
            <span className="pc">{pct(r.value, total)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Panel({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="an-panel">
      <h3>{title}</h3>
      {sub && <div className="sub">{sub}</div>}
      {children}
    </section>
  );
}

/** "12/01" labels for the chart axis, from each day's local midnight. */
export const dayLabel = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
};
export const dayDate = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const LoadingNote = () => (
  <div style={{ padding: 24, textAlign: "center" }}>
    <Spinner />
  </div>
);
