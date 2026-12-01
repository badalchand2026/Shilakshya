import { api } from "@/lib/api";
import { fallbackProjectCategories, fallbackProjects } from "@/data/projects-fallback";
import type { Project, ProjectCategory } from "@/types/project";

const cache = { next: { revalidate: 60 } } as RequestInit;

// Until the admin has published this many projects, the site shows the default portfolio so the section is never half empty.
const MIN_PROJECTS = 4;

// Public endpoint: GET /api/projects?limit=  (latest published projects, ordered by the admin's sort order)
async function fetchProjects(limit: number): Promise<Project[]> {
  try {
    const { data } = await api<{ projects: Project[] }>(`/projects?page=1&limit=${limit}`, cache);
    return data.projects;
  } catch {
    return [];
  }
}

// Public endpoint: GET /api/project-categories  (only categories that have published projects)
async function fetchProjectCategories(): Promise<ProjectCategory[]> {
  try {
    const { data } = await api<{ categories: ProjectCategory[] }>("/project-categories", cache);
    return data.categories;
  } catch {
    return [];
  }
}

/** Projects and their filter categories, always as a matching pair (admin data, or the default portfolio). */
export async function getProjectShowcase(limit = 12): Promise<{ projects: Project[]; categories: ProjectCategory[] }> {
  const [projects, categories] = await Promise.all([fetchProjects(limit), fetchProjectCategories()]);
  if (projects.length >= MIN_PROJECTS) return { projects, categories };
  return { projects: fallbackProjects.slice(0, limit), categories: fallbackProjectCategories };
}
