"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import type { RangeId } from "@/lib/admin/ranges";
import { Breakdown, LineChart, LoadingNote, PALETTE, Panel, RangeTabs, dayDate, dayLabel, useSummary } from "../analytics";
import EnquiryList from "../EnquiryList";
import { formatDateTime } from "../ui";

/** The deeper view: daily traffic, where visits begin, what gets clicked, a day-by-day table and the enquiries received. */
export default function Analytics() {
  const [range, setRange] = useState<RangeId>("30");
  const { data, error, loading, reload } = useSummary(range);
  const noVisits = data && data.current.pageviews === 0 && data.previous.pageviews === 0 && !data.lastEventAt;
  const daily = data?.daily ?? [];

  return (
    <>
      <div className="adm-head">
        <div style={{ flex: 1, minWidth: 220 }}>
          <h2>Analytics</h2>
          <p>Where your visitors come from and what they look at.</p>
        </div>
        <button type="button" className="adm-btn" onClick={() => void reload()} disabled={loading}>
          <RefreshCw style={loading ? { animation: "adm-rot 0.8s linear infinite" } : undefined} /> Refresh
        </button>
      </div>

      <RangeTabs range={range} onChange={setRange} />

      {error ? (
        <div className="adm-alert" role="alert">{error}</div>
      ) : !data ? (
        <LoadingNote />
      ) : (
        <>
          {noVisits && (
            <section className="an-panel">
              <div className="an-empty">
                <b>No visits recorded yet</b>
                Counting starts as soon as people browse the public website. Visits from signed-in admins and from visitors who send “Do Not Track” are not counted.
              </div>
            </section>
          )}

          <Panel title="Visitors, sessions and pageviews" sub="Daily totals across the whole period">
            <LineChart
              alt="Daily traffic"
              labels={daily.map((d) => dayLabel(d.start))}
              series={[
                { name: "Pageviews", color: PALETTE[1], values: daily.map((d) => d.pageviews) },
                { name: "Sessions", color: PALETTE[0], values: daily.map((d) => d.sessions) },
                { name: "Visitors", color: PALETTE[2], values: daily.map((d) => d.visitors) },
              ]}
            />
          </Panel>

          <div className="an-two">
            <Panel title="Landing pages" sub="Where visits begin">
              <Breakdown rows={data.entryPages} />
            </Panel>
            <Panel title="Most clicked" sub="Phone numbers, email addresses and links to other sites">
              <Breakdown rows={data.topTargets} empty="No phone, email or outside-link clicks yet." />
            </Panel>
          </div>

          <Panel title="Day by day" sub="Every day in the selected period">
            <div className="an-scroll">
              <table className="an-tbl">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Visitors</th>
                    <th>Sessions</th>
                    <th>Pageviews</th>
                    <th>Enquiries</th>
                  </tr>
                </thead>
                <tbody>
                  {daily
                    .slice()
                    .reverse()
                    .map((d) => (
                      <tr key={d.start}>
                        <td>{dayDate(d.start)}</td>
                        <td>{d.visitors}</td>
                        <td>{d.sessions}</td>
                        <td>{d.pageviews}</td>
                        <td>{d.enquiries}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <EnquiryList items={data.inquiries} />

          <p style={{ color: "var(--muted)", fontSize: 12.5, marginTop: 4 }}>
            {data.lastEventAt ? `Last visit recorded ${formatDateTime(data.lastEventAt)}. ` : ""}
            {data.truncated && "This period has more visits than can be shown exactly, so the numbers are approximate."}
          </p>
        </>
      )}
    </>
  );
}
