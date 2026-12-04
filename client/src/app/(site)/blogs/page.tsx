import { pageMetadata } from "@/lib/site-content";
import BlogCard from "@/components/sections/blogs/BlogCard";
import Reveal from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import { getBlogs } from "@/services/blogs.service";

export async function generateMetadata() {
  return pageMetadata("blogs");
}

export default async function BlogsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page } = await searchParams;
  const current = Math.max(1, Number.parseInt(page ?? "1", 10) || 1);
  const { blogs, pagination } = await getBlogs(current, 9);

  return (
    <>
      <PageHeader title="Blogs" image="/images/banners/blog-banner.jpg" overlay="bg-black/30" />
      <section className="bg-ice-50/60 py-14 lg:py-16">
        <Container>
          {blogs.length > 0 ? (
            <>
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {blogs.map((blog, index) => (
                  <Reveal key={blog.id} delay={(index % 3) * 120} className="h-full">
                    <BlogCard blog={blog} />
                  </Reveal>
                ))}
              </div>
              <Pagination current={pagination.currentPage} total={pagination.totalPages} basePath="/blogs" />
            </>
          ) : (
            <p className="py-16 text-center text-lg text-slate-500">No blog posts yet. Please check back soon.</p>
          )}
        </Container>
      </section>
    </>
  );
}
