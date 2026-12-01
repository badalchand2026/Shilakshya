// Shape returned by GET /api/media-coverage (server: MediaCoverage model)
export type MediaCoverage = {
  id: string;
  name: string; // outlet, e.g. "Ekantipur"
  headline: string;
  excerpt: string;
  url: string;
  imageUrl: string;
  imageAlt: string | null;
  sortOrder: number;
};
