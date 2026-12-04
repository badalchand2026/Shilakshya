import prisma from "../../config/prisma.js";

const BOT_PATTERN = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget|python-requests/i;
export const isBot = (userAgent = "") => BOT_PATTERN.test(userAgent);

export const recordEvent = (data) =>
  prisma.analyticsEvent.create({
    data: {
      type: data.type,
      visitorId: data.visitorId,
      sessionId: data.sessionId,
      path: data.path,
      referrer: data.referrer || null,
      target: data.target || null,
      durationMs: data.durationMs ?? null,
      scrollDepth: data.scrollDepth ?? null,
      device: data.device ?? null,
    },
    select: { id: true },
  });

const distinct = (rows, key) => new Set(rows.map((r) => r[key])).size;
const round1 = (n) => Math.round(n * 10) / 10;

// All the headline numbers for one slice of time.
function metricsFor(events, inquiries) {
  const views = events.filter((e) => e.type === "PAGEVIEW");
  const leaves = events.filter((e) => e.type === "PAGE_LEAVE");
  const timed = leaves.filter((e) => e.durationMs !== null);
  const scrolled = leaves.filter((e) => e.scrollDepth !== null);
  const sessions = distinct(views, "sessionId");
  const count = (type) => events.filter((e) => e.type === type).length;

  return {
    visitors: distinct(views, "visitorId"),
    sessions,
    pageviews: views.length,
    pagesPerSession: sessions ? round1(views.length / sessions) : 0,
    avgTimeSec: timed.length ? Math.round(timed.reduce((a, e) => a + e.durationMs, 0) / timed.length / 1000) : 0,
    avgScrollDepth: scrolled.length ? Math.round(scrolled.reduce((a, e) => a + e.scrollDepth, 0) / scrolled.length) : 0,
    phoneClicks: count("PHONE_CLICK"),
    emailClicks: count("EMAIL_CLICK"),
    formStarts: count("FORM_START"),
    formSubmits: count("FORM_SUBMIT"),
    outboundClicks: count("OUTBOUND_CLICK"),
    enquiries: inquiries.length,
    leadRate: sessions ? round1((inquiries.length / sessions) * 100) : 0,
  };
}

// One value per bucket, so the dashboard can draw a small trend line.
function bucketed(events, inquiries, from, to, buckets) {
  const width = (to - from) / buckets;
  const slot = (date) => Math.min(buckets - 1, Math.max(0, Math.floor((date.getTime() - from) / width)));
  const empty = () => Array.from({ length: buckets }, () => []);
  const ev = empty();
  const inq = empty();
  events.forEach((e) => ev[slot(e.createdAt)].push(e));
  inquiries.forEach((q) => inq[slot(q.createdAt)].push(q));
  const per = (fn) => ev.map((rows, i) => fn(rows, inq[i]));
  return {
    visitors: per((rows) => distinct(rows.filter((e) => e.type === "PAGEVIEW"), "visitorId")),
    pageviews: per((rows) => rows.filter((e) => e.type === "PAGEVIEW").length),
    enquiries: per((_rows, q) => q.length),
    avgTimeSec: per((rows) => {
      const timed = rows.filter((e) => e.type === "PAGE_LEAVE" && e.durationMs !== null);
      return timed.length ? Math.round(timed.reduce((a, e) => a + e.durationMs, 0) / timed.length / 1000) : 0;
    }),
    phoneClicks: per((rows) => rows.filter((e) => e.type === "PHONE_CLICK").length),
    emailClicks: per((rows) => rows.filter((e) => e.type === "EMAIL_CLICK").length),
    formStarts: per((rows) => rows.filter((e) => e.type === "FORM_START").length),
    outboundClicks: per((rows) => rows.filter((e) => e.type === "OUTBOUND_CLICK").length),
  };
}

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

const top = (map, limit) =>
  [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([label, value]) => ({ label, value }));

const DAY_MS = 86_400_000;

// One row per day of the period (the browser sends days that start at its local midnight).
function dailyRows(events, inquiries, from, to) {
  const days = Math.min(400, Math.max(1, Math.round((to - from) / DAY_MS)));
  const slot = (date) => Math.min(days - 1, Math.max(0, Math.floor((date.getTime() - from) / DAY_MS)));
  const ev = Array.from({ length: days }, () => []);
  const inq = Array.from({ length: days }, () => 0);
  events.forEach((e) => ev[slot(e.createdAt)].push(e));
  inquiries.forEach((q) => {
    inq[slot(q.createdAt)] += 1;
  });
  return ev.map((rows, i) => {
    const views = rows.filter((e) => e.type === "PAGEVIEW");
    return {
      start: new Date(from + i * DAY_MS).toISOString(),
      visitors: distinct(views, "visitorId"),
      sessions: distinct(views, "sessionId"),
      pageviews: views.length,
      enquiries: inq[i],
    };
  });
}

export async function getSummary({ from, to, buckets }) {
  const length = to.getTime() - from.getTime();
  const prevFrom = new Date(from.getTime() - length);

  const [events, inquiries, latest] = await Promise.all([
    prisma.analyticsEvent.findMany({
      where: { createdAt: { gte: prevFrom, lt: to } },
      select: { type: true, visitorId: true, sessionId: true, path: true, referrer: true, target: true, durationMs: true, scrollDepth: true, device: true, createdAt: true },
      orderBy: { createdAt: "asc" },
      take: 200_000,
    }),
    prisma.contactInquiry.findMany({ where: { createdAt: { gte: prevFrom, lt: to } }, select: { id: true, fullName: true, email: true, phone: true, address: true, source: true, isManual: true, serviceRequired: true, projectType: true, projectDetails: true, status: true, createdAt: true }, orderBy: { createdAt: "desc" } }),
    prisma.analyticsEvent.findFirst({ orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
  ]);

  const inRange = (row) => row.createdAt >= from;
  const current = events.filter(inRange);
  const previous = events.filter((e) => !inRange(e));
  const currentInquiries = inquiries.filter(inRange);
  const previousInquiries = inquiries.filter((q) => !inRange(q));

  const views = current.filter((e) => e.type === "PAGEVIEW");
  const pages = new Map();
  const sources = new Map();
  const devices = new Map();
  const targets = new Map();
  views.forEach((e) => {
    pages.set(e.path, (pages.get(e.path) ?? 0) + 1);
    devices.set(e.device ?? "unknown", (devices.get(e.device ?? "unknown") ?? 0) + 1);
  });
  // a visit is counted once per session, at its first page
  const seenSessions = new Set();
  const entries = new Map();
  views.forEach((e) => {
    if (seenSessions.has(e.sessionId)) return;
    seenSessions.add(e.sessionId);
    const source = hostOf(e.referrer ?? "") || "Direct";
    sources.set(source, (sources.get(source) ?? 0) + 1);
    entries.set(e.path, (entries.get(e.path) ?? 0) + 1); // the page each visit started on
  });
  current
    .filter((e) => e.type === "OUTBOUND_CLICK" || e.type === "PHONE_CLICK" || e.type === "EMAIL_CLICK")
    .forEach((e) => targets.set(e.target || e.type, (targets.get(e.target || e.type) ?? 0) + 1));

  return {
    range: { from, to },
    current: metricsFor(current, currentInquiries),
    previous: metricsFor(previous, previousInquiries),
    series: bucketed(current, currentInquiries, from.getTime(), to.getTime(), buckets),
    topPages: top(pages, 8),
    sources: top(sources, 8),
    devices: top(devices, 4),
    topTargets: top(targets, 8),
    entryPages: top(entries, 8),
    daily: dailyRows(current, currentInquiries, from.getTime(), to.getTime()),
    inquiries: currentInquiries.slice(0, 200),
    lastEventAt: latest?.createdAt ?? null,
    truncated: events.length >= 200_000,
  };
}
