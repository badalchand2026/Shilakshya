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
export type Summary = {
  current: Metrics;
  previous: Metrics;
  series: Record<"visitors" | "pageviews" | "enquiries" | "avgTimeSec" | "phoneClicks" | "emailClicks" | "formStarts" | "outboundClicks", number[]>;
  topPages: { label: string; value: number }[];
  sources: { label: string; value: number }[];
  devices: { label: string; value: number }[];
  topTargets: { label: string; value: number }[];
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

export const LoadingNote = () => (
  <div style={{ padding: 24, textAlign: "center" }}>
    <Spinner />
  </div>
);
