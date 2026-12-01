import { api } from "@/lib/api";
import type { WhyChooseUsItem } from "@/types/project";

// Public endpoint: GET /api/why-choose-us  (published items, ordered by the admin's sort order)
export async function getWhyChooseUs(limit = 6): Promise<WhyChooseUsItem[]> {
  try {
    const { data } = await api<{ items: WhyChooseUsItem[] }>(`/why-choose-us?page=1&limit=${limit}`, {
      next: { revalidate: 60 },
    } as RequestInit);
    return data.items;
  } catch {
    return [];
  }
}
