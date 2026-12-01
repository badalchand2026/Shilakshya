import { pageMetadata } from "@/lib/site-content";
import Link from "next/link";
import GalleryGrid from "@/components/sections/gallery/GalleryGrid";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import { cn } from "@/lib/utils";
import { getGalleryCategories, getGalleryItems } from "@/services/gallery.service";

export async function generateMetadata() {
  return pageMetadata("gallery");
}

export const revalidate = 60;

const PAGE_SIZE = 12;

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ category?: string; page?: string }> }) {
  const { category: categorySlug, page } = await searchParams;
  const current = Math.max(1, Number.parseInt(page ?? "1", 10) || 1);

  const categories = await getGalleryCategories();
  // An unknown ?category= falls back to "All Projects" instead of showing an empty page.
  const activeCategory = categories.find((c) => c.slug === categorySlug);
  const { galleryItems, pagination } = await getGalleryItems(current, PAGE_SIZE, activeCategory?.id);

  const pill = "rounded-full px-5 py-2 font-heading text-sm font-medium transition-colors md:text-base";
  const basePath = activeCategory ? `/gallery?category=${activeCategory.slug}` : "/gallery";

  return (
    <>
      <PageHeader title="Gallery" image="/images/banners/gallery-banner.png" overlay="bg-black/30" />
      <section className="bg-gray-50 py-10 lg:py-14">
        <Container>
          {categories.length > 0 && (
            <nav aria-label="Filter gallery by category" className="mb-10 flex flex-wrap justify-center gap-3">
              <Link
                href="/gallery"
                aria-current={!activeCategory ? "page" : undefined}
                className={cn(pill, !activeCategory ? "bg-navy-900 text-white" : "bg-gray-200 text-navy-900 hover:bg-gray-300")}
              >
                All Projects
              </Link>
              {categories.map((category) => {
                const isActive = category.id === activeCategory?.id;
                return (
                  <Link
                    key={category.id}
                    href={`/gallery?category=${category.slug}`}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(pill, isActive ? "bg-navy-900 text-white" : "bg-gray-200 text-navy-900 hover:bg-gray-300")}
                  >
                    {category.name}
                  </Link>
                );
              })}
            </nav>
          )}

          {galleryItems.length > 0 ? (
            <>
              <p className="mb-6 text-sm text-slate-500">
                Showing {galleryItems.length} of {pagination.totalItems} {pagination.totalItems === 1 ? "photo" : "photos"}
                {activeCategory ? ` in ${activeCategory.name}` : ""}
              </p>
              <GalleryGrid items={galleryItems} />
              <Pagination current={pagination.currentPage} total={pagination.totalPages} basePath={basePath} />
            </>
          ) : (
            <div className="py-16 text-center">
              <p className="text-xl text-slate-500">
                {activeCategory ? "No photos in this category yet." : "Our gallery is being updated. Please check back soon."}
              </p>
              {activeCategory && (
                <Link href="/gallery" className="mt-5 inline-block font-heading font-semibold text-navy-600 underline hover:text-navy-900">
                  View all projects
                </Link>
              )}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
