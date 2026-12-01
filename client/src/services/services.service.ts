import { ApiError, api } from "@/lib/api";
import { fallbackServices } from "@/data/services-fallback";
import type { Service } from "@/types/service";

const cache = { next: { revalidate: 60 } } as RequestInit;

// Until the admin has added this many services, the site shows the default list so the page is never half empty.
const MIN_SERVICES = 4;

// Public endpoint: GET /api/servicess  (all published services, ordered by the admin's sort order)
export async function getServices(limit = 100): Promise<Service[]> {
  try {
    const { data } = await api<{ services: Service[] }>(`/servicess?limit=${limit}&sortBy=sortOrder&sortOrder=asc`, cache);
    if (data.services.length >= MIN_SERVICES) return data.services;
  } catch {
    // API unreachable: fall through to the default list
  }
  return fallbackServices;
}

// Public endpoint: GET /api/servicess/:slug  (null when the service does not exist or is unpublished)
export async function getServiceBySlug(slug: string): Promise<Service | null> {
  try {
    const { data } = await api<Service>(`/servicess/${encodeURIComponent(slug)}`, cache);
    return data;
  } catch (e) {
    if (e instanceof ApiError && e.status !== 404 && e.status < 500) throw e;
    return fallbackServices.find((s) => s.slug === slug) ?? null;
  }
}
