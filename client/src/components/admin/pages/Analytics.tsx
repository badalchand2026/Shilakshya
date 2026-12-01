"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import type { RangeId } from "@/lib/admin/ranges";
import { AnalyticsCards, LoadingNote, RangeTabs, useSummary } from "../analytics";
import { Empty, formatDateTime } from "../ui";

function BarList({ title, rows, empty }: { title: string; rows: { label: string; value: number }[]; empty: string }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <section className="adm-card">
      <div className="adm-sec-h">{title}</div>
      {rows.length === 0 ? (
        <div style={{ padding: "22px 18px", color: "var(--muted)" }}>{empty}</div>
      ) : (
        <ul style={{ listStyle: "none", margin: 0, padding: "8px 18px 14px" }}>
          {rows.map((r) => (
            <li key={r.label} style={{ padding: "7px 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 4 }}>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.label}</span>
                <b>{r.value}</b>
              </div>
              <div style={{ height: 6, borderRadius: 99, background: "var(--panel-3)" }}>
                <div style={{ width: `${(r.value / max) * 100}%`, height: "100%", borderRadius: 99, background: "var(--brand)" }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Visitors, page views, clicks and forms for a chosen period, with the pages and sources behind them. */
export default function Analytics() {
  const [range, setRange] = useState<RangeId>("7");
  const { data, error, loading, reload } = useSummary(range);
  const noVisits = data && data.current.pageviews === 0 && data.previous.pageviews === 0 && !data.lastEventAt;

  return (
    <>
      <div className="adm-head">
        <div style={{ flex: 1, minWidth: 220 }}>
          <h2>Analytics</h2>
          <p>How many people visit the website, what they do there and where they come from.</p>
        </div>
        <button type="button" className="adm-btn" onClick={() => void reload()} disabled={loading}>
          <RefreshCw style={loading ? { animation: "adm-rot 0.8s linear infinite" } : undefined} /> Refresh
        </button>
      </div>

      <RangeTabs range={range} onChange={setRange} />

      {error ? (
        <div className="adm-alert" role="alert">{error}</div>
      ) : (
        <>
          {noVisits && (
            <div className="adm-note" style={{ marginBottom: 16 }}>
              No visits have been recorded yet. Counting starts as soon as people browse the public website. Visits from signed-in admins and from visitors who
              send “Do Not Track” are not counted.
            </div>
          )}
          {data ? <AnalyticsCards data={data} /> : <LoadingNote />}

          {data && (
            <>
              <div className="adm-grid adm-stats-lg" style={{ marginTop: 20 }}>
                <BarList title="Top pages" rows={data.topPages} empty="No page views in this period." />
                <BarList title="Where visitors come from" rows={data.sources} empty="No visits in this period." />
                <BarList title="Devices" rows={data.devices} empty="No visits in this period." />
                <BarList title="Most clicked links" rows={data.topTargets} empty="No phone, email or outside-link clicks yet." />
              </div>
              <p style={{ color: "var(--muted)", fontSize: 12.5, marginTop: 14 }}>
                {data.lastEventAt ? `Last visit recorded ${formatDateTime(data.lastEventAt)}. ` : ""}
                Percentages compare with the previous period of the same length.
                {data.truncated && " This period has more visits than can be shown exactly, so the numbers are approximate."}
              </p>
              {data.current.pageviews === 0 && !noVisits && <Empty title="No visits in this period">Try a longer period.</Empty>}
            </>
          )}
        </>
      )}
    </>
  );
}
