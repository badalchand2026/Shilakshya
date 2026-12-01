import { api } from "@/lib/api";
import type { GalleryCategory, GalleryItem, GalleryPagination } from "@/types/gallery";

const cache = { next: { revalidate: 60 } } as RequestInit;

const emptyPagination = (limit: number): GalleryPagination => ({
  totalItems: 0,
  currentPage: 1,
  totalPages: 0,
  limit,
  hasNextPage: false,
  hasPreviousPage: false,
});

// Public endpoint: GET /api/gallery?page=&limit=&categoryId=
export async function getGalleryItems(
  page = 1,
  limit = 12,
  categoryId?: string,
): Promise<{ galleryItems: GalleryItem[]; pagination: GalleryPagination }> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit), sortBy: "sortOrder", sortOrder: "asc" });
  if (categoryId) params.set("categoryId", categoryId);
  try {
    const { data } = await api<{ galleryItems: GalleryItem[]; pagination: GalleryPagination }>(`/gallery?${params}`, cache);
    return data;
  } catch {
    return { galleryItems: [], pagination: emptyPagination(limit) };
  }
}

// Public endpoint: GET /api/gallery/categories (only categories that have published photos)
export async function getGalleryCategories(): Promise<GalleryCategory[]> {
  try {
    const { data } = await api<{ categories: GalleryCategory[] }>("/gallery/categories", cache);
    return data.categories;
  } catch {
    return [];
  }
}
