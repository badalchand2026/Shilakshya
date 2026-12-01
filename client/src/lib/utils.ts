export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** "November 23, 2026" (cards) or "23 November 2026" (article page). Always UTC so server and browser agree. */
export function formatDate(iso: string | null | undefined, style: "us" | "gb" = "us") {
  if (!iso) return "";
  return new Intl.DateTimeFormat(style === "us" ? "en-US" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

/** "March 2025" (project completion dates). Always UTC so server and browser agree. */
export function formatMonthYear(iso: string | null | undefined) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
}
