import Link from "next/link";
import { cn } from "@/lib/utils";

/** Server-rendered pagination using ?page=N links. */
export default function Pagination({ current, total, basePath }: { current: number; total: number; basePath: string }) {
  if (total <= 1) return null;
  // basePath may already carry a query string (e.g. "/gallery?category=interior")
  const href = (p: number) => (p === 1 ? basePath : `${basePath}${basePath.includes("?") ? "&" : "?"}page=${p}`);
  const item = "flex h-10 min-w-10 items-center justify-center rounded-md border px-3 font-semibold transition-colors";

  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {current > 1 && (
        <Link href={href(current - 1)} className={cn(item, "border-slate-300 bg-white hover:bg-ice-50")}>
          Previous
        </Link>
      )}
      {Array.from({ length: total }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === current ? "page" : undefined}
          className={cn(item, p === current ? "border-navy-900 bg-navy-900 text-white" : "border-slate-300 bg-white hover:bg-ice-50")}
        >
          {p}
        </Link>
      ))}
      {current < total && (
        <Link href={href(current + 1)} className={cn(item, "border-slate-300 bg-white hover:bg-ice-50")}>
          Next
        </Link>
      )}
    </nav>
  );
}
