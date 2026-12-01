// Shape returned by GET /api/testimonials (server: Testimonial model)
export type Testimonial = {
  id: string;
  name: string;
  role: string;
  imageUrl: string; // the client's photo ("" when there is none)
  imageAlt: string | null;
  logoImageUrl: string;
  logoImageAlt: string | null;
  content: string;
  rating: number; // 1 to 5
  sortOrder: number;
};
