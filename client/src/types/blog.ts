// Shapes returned by GET /api/blogs and GET /api/blogs/:slug
export type RichNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichNode[];
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
};

export type BlogCategory = { id: string; name: string; slug: string };
export type BlogTag = { tag: { id: string; name: string; slug: string } };

export type BlogSummary = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  featuredImage: string | null;
  imageAlt: string | null;
  isFeatured: boolean;
  readingTime: number;
  publishedAt: string | null;
  author: { fullName: string } | null;
  category: BlogCategory | null;
  tags: BlogTag[];
};

export type BlogDetail = BlogSummary & {
  content: RichNode | null;
  metaTitle: string | null;
  metaDescription: string | null;
  focusKeyword: string | null;
  canonicalUrl: string | null;
};

export type Pagination = {
  currentPage: number;
  limit: number;
  totalBlogs: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};
