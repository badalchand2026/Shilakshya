import type { Metadata } from "next";
import { API_URL, assetUrl } from "@/lib/api";
import { pageTextDefaults, seoPages } from "@/lib/page-texts";

export type SiteContent = {
  site: { siteTitle?: string; siteDescription?: string; ogImage?: string };
  seo: Record<string, { title?: string; description?: string }>;
  texts: Record<string, string>;
};

const empty: SiteContent = { site: {}, seo: {}, texts: {} };

/** Site details, per-page SEO text and edited wording from GET /api/site (cached for a minute). */
export async function getSiteContent(): Promise<SiteContent> {
  try {
    const res = await fetch(`${API_URL}/site`, { next: { revalidate: 60 } });
    if (!res.ok) return empty;
    const body = (await res.json()) as { data?: Partial<SiteContent> };
    return { site: body.data?.site ?? {}, seo: body.data?.seo ?? {}, texts: body.data?.texts ?? {} };
  } catch {
    return empty;
  }
}

/** Returns a function that gives the edited text for a key, or the built-in default when nothing was edited. */
export async function getTexts() {
  const { texts } = await getSiteContent();
  return (key: string) => (texts[key]?.trim() ? texts[key] : (pageTextDefaults[key] ?? ""));
}

/** Page metadata: the admin's "Site & SEO" text when set, otherwise the built-in default of that page. */
export async function pageMetadata(pageKey: string): Promise<Metadata> {
  const { site, seo } = await getSiteContent();
  const page = seoPages.find((p) => p.key === pageKey);
  const custom = seo[pageKey] ?? {};
  const description = custom.description || page?.description;
  const image = site.ogImage ? assetUrl(site.ogImage) : undefined;
  return {
    // a title typed in the admin is used exactly as written; the default gets the "| Shilakshya Griha Nirman" suffix
    title: custom.title ? { absolute: custom.title } : pageKey === "home" ? undefined : page?.title,
    description,
    ...(image && { openGraph: { images: [image] } }),
  };
}
