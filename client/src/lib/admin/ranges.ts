// Period selector shared by the dashboard and the Analytics page.
export const DAY = 86_400_000;

export const ranges = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "7", label: "Last 7 days" },
  { id: "30", label: "Last 30 days" },
  { id: "90", label: "Last 90 days" },
  { id: "365", label: "Last 365 days" },
] as const;
export type RangeId = (typeof ranges)[number]["id"];

const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export const ymd = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Start (inclusive) and end (exclusive) of a period, in the browser's local days, and how many trend-line points to draw. */
export function bounds(range: RangeId) {
  const today = dayStart(new Date());
  let start: number;
  let end: number;
  if (range === "today") [start, end] = [today, today + DAY];
  else if (range === "yesterday") [start, end] = [today - DAY, today];
  else {
    const n = Number(range);
    [start, end] = [today - (n - 1) * DAY, today + DAY];
  }
  return { start, end, buckets: range === "today" || range === "yesterday" ? 8 : Math.min(Number(range), 26) };
}

export const rangeLabel = (range: RangeId) => {
  const b = bounds(range);
  return range === "today" || range === "yesterday" ? ymd(b.start) : `${ymd(b.start)} → ${ymd(b.end - DAY)}`;
};
