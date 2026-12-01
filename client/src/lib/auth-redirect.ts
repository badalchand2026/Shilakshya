import type { Role } from "@/types/auth";

/** Only allow same-site relative paths (blocks open redirects like //evil.com). */
export function safeNext(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}

/** Where to send someone after signing in. Admins land on the dashboard by default. */
export function postLoginPath(role: Role, next?: string | null) {
  return safeNext(next) ?? (role === "ADMIN" ? "/admin" : "/");
}
