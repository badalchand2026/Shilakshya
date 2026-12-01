import type { AuthPayload } from "@/types/auth";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

/** Turns an API-returned path like "/uploads/x.jpg" into a full URL. Absolute URLs and site assets pass through. */
export function assetUrl(path: string) {
  if (!path || /^https?:\/\//.test(path)) return path;
  if (path.startsWith("/uploads")) return `${API_URL.replace(/\/api\/?$/, "")}${path}`;
  return path;
}

export type ApiEnvelope<T> = { success: boolean; message: string; data: T };

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors: { field: string; message: string }[] = [],
  ) {
    super(message);
  }
}

/* ---------- access token (memory only, never localStorage) ---------- */
let accessToken: string | null = null;
export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

/* ---------- refresh (single-flight so rotation never races) ---------- */
let refreshing: Promise<AuthPayload | null> | null = null;

export function refreshSession(): Promise<AuthPayload | null> {
  refreshing ??= (async () => {
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, { method: "POST", credentials: "include" });
      if (!res.ok) {
        accessToken = null;
        return null;
      }
      const body: ApiEnvelope<AuthPayload> = await res.json();
      accessToken = body.data.accessToken;
      return body.data;
    } catch {
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

/* ---------- main fetch wrapper ---------- */
export async function api<T>(path: string, init: RequestInit = {}, retried = false): Promise<ApiEnvelope<T>> {
  const headers = new Headers(init.headers);
  // File uploads (FormData) must not get a JSON content type: the browser sets the multipart boundary itself.
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  const res = await fetch(`${API_URL}${path}`, { ...init, headers, credentials: "include" });

  // Expired access token on a non-auth route: refresh once, then retry.
  if (res.status === 401 && !retried && !path.startsWith("/auth/")) {
    const session = await refreshSession();
    if (session) return api<T>(path, init, true);
  }

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, body?.message ?? res.statusText, body?.errors ?? []);
  }
  return body as ApiEnvelope<T>;
}
