import { api } from "@/lib/api";
import type { Statistic } from "@/types/about";

// Public endpoint: GET /api/statistics  (published numbers, ordered by the admin's sort order)
export async function getStatistics(): Promise<Statistic[]> {
  try {
    const { data } = await api<{ statistics: Statistic[] }>("/statistics", { next: { revalidate: 60 } } as RequestInit);
    return data.statistics;
  } catch {
    return [];
  }
}
