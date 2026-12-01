import { api } from "@/lib/api";
import { fallbackMedia } from "@/data/media-fallback";
import type { MediaCoverage } from "@/types/media";

// Public endpoint: GET /api/media-coverage
export async function getMediaCoverage(limit = 100): Promise<MediaCoverage[]> {
  try {
    const { data } = await api<{ items: MediaCoverage[] }>(`/media-coverage?limit=${limit}`, {
      next: { revalidate: 60 },
    } as RequestInit);
    if (data.items.length > 0) return data.items;
  } catch {
    // API unreachable: fall through to the static list
  }
  return fallbackMedia;
}
