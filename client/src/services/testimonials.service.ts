import { api } from "@/lib/api";
import { fallbackTestimonials } from "@/data/testimonials-fallback";
import type { Testimonial } from "@/types/testimonial";

// Until the admin has published this many testimonials, the site shows the default reviews.
const MIN_TESTIMONIALS = 2;

// Public endpoint: GET /api/testimonials  (published testimonials, ordered by the admin's sort order)
export async function getTestimonials(limit = 10): Promise<Testimonial[]> {
  try {
    const { data } = await api<Testimonial[]>(`/testimonials?page=1&limit=${limit}`, { next: { revalidate: 60 } } as RequestInit);
    if (data.length >= MIN_TESTIMONIALS) return data;
  } catch {
    // API unreachable: fall through to the default reviews
  }
  return fallbackTestimonials;
}
