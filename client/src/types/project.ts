// Shapes returned by GET /api/projects and GET /api/project-categories (server: Project, ProjectCategory models)
export type ProjectCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  totalProjects: number;
};

export type Project = {
  id: string;
  title: string;
  slug: string;
  description: string;
  imageUrl: string;
  imageAlt: string | null;
  completionDate: string;
  sortOrder: number;
  category: { id: string; name: string; slug: string };
};

// Shape returned by GET /api/why-choose-us (server: WhyChooseUs model)
export type WhyChooseUsItem = {
  id: string;
  icon: string; // lucide icon name in kebab-case, e.g. "drafting-compass"
  title: string;
  description: string;
  features: string[];
  color: string; // CSS color, e.g. "#17B8A6"
  sortOrder: number;
};
