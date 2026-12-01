import type { Project, ProjectCategory } from "@/types/project";

// Shown on the site until the admin has published at least 4 projects (the same portfolio photos as the live site).
// These have no titles, so the cards show the photo and its category only.
const residential = { id: "fallback-residential", name: "Residential", slug: "residential" };
const interior = { id: "fallback-interior-design", name: "Interior Design", slug: "interior-design" };
const landscape = { id: "fallback-landscape", name: "Landscape", slug: "landscape" };

const make = (n: number, category: Project["category"], alt: string): Project => ({
  id: `fallback-project-${n}`,
  title: "",
  slug: `project-${n}`,
  description: "",
  imageUrl: `/images/projects/project-${String(n).padStart(2, "0")}.jpg`,
  imageAlt: alt,
  completionDate: "",
  sortOrder: n,
  category,
});

export const fallbackProjects: Project[] = [
  make(1, residential, "Modern residential building facade"),
  make(2, interior, "Bedroom interior with a coral accent wall and wooden wardrobe"),
  make(3, landscape, "Courtyard house seen from above"),
  make(4, interior, "Living room with a chandelier and wooden beams"),
  make(5, interior, "Double-height living room with wooden staircase"),
  make(6, residential, "Contemporary house with a stone-clad entrance"),
  make(7, landscape, "Landscape plan of gardens and red-roofed pavilions"),
  make(8, residential, "Residential building with an arched balcony"),
  make(9, residential, "Modern house at dusk with warm lighting"),
  make(10, interior, "Dining room with wooden ceiling and curtains"),
  make(11, interior, "Puja room with a marble backdrop"),
];

const count = (slug: string) => fallbackProjects.filter((p) => p.category.slug === slug).length;

export const fallbackProjectCategories: ProjectCategory[] = [residential, interior, landscape].map((c) => ({
  id: c.id,
  name: c.name,
  slug: c.slug,
  description: null,
  totalProjects: count(c.slug),
}));
