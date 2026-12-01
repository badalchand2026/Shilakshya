// Shapes returned by GET /api/gallery and GET /api/gallery/categories (server: Gallery, GalleryCategory models)
export type GalleryCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count: { galleryItems: number };
};

export type GalleryItem = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  imageAlt: string | null;
  sortOrder: number;
  createdAt: string;
  category: { id: string; name: string; slug: string };
};

export type GalleryPagination = {
  totalItems: number;
  currentPage: number;
  totalPages: number;
  limit: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};
