import { ApiError, api } from "@/lib/api";
import type { BlogDetail, BlogSummary, Pagination } from "@/types/blog";

const cache = { next: { revalidate: 60 } } as RequestInit;

const emptyPagination: Pagination = {
  currentPage: 1,
  limit: 9,
  totalBlogs: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

// Public endpoint: GET /api/blogs?page=&limit=
export async function getBlogs(page = 1, limit = 9): Promise<{ blogs: BlogSummary[]; pagination: Pagination }> {
  try {
    const { data } = await api<{ blogs: BlogSummary[]; pagination: Pagination }>(`/blogs?page=${page}&limit=${limit}`, cache);
    return data;
  } catch {
    return { blogs: [], pagination: emptyPagination };
  }
}

// Public endpoint: GET /api/blogs/:slug  (returns null when the post does not exist)
export async function getBlogBySlug(slug: string): Promise<BlogDetail | null> {
  try {
    const { data } = await api<{ blog: BlogDetail }>(`/blogs/${encodeURIComponent(slug)}`, cache);
    return data.blog;
  } catch (e) {
    if (e instanceof ApiError && e.status !== 404 && e.status < 500) throw e;
    return null;
  }
}
