// Shape returned by GET /api/servicess and GET /api/servicess/:slug (server: Service model)
export type Service = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: string; // free text set in the admin, e.g. "Planning & Design"
  benefits: string[];
  imageUrl: string;
  imageAlt: string | null;
  sortOrder: number;
};
