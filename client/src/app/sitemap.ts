import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { seoPages } from "@/lib/page-texts";
import { getBlogs } from "@/services/blogs.service";
import { getServices } from "@/services/services.service";

export const revalidate = 3600;

/** Every public page, plus each published blog post and service, for search engines. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url.replace(/\/$/, "");
  const [{ blogs }, services] = await Promise.all([getBlogs(1, 50), getServices()]);

  return [
    ...seoPages.map((p) => ({ url: `${base}${p.path}`, changeFrequency: "weekly" as const, priority: p.path === "/" ? 1 : 0.7 })),
    ...services.map((s) => ({ url: `${base}/service/${s.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...blogs.map((b) => ({
      url: `${base}/blog/${b.slug}`,
      lastModified: b.publishedAt ?? undefined,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
