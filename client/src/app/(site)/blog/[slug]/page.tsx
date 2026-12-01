import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import RichContent from "@/components/sections/blogs/RichContent";
import BlogImage from "@/components/ui/BlogImage";
import Container from "@/components/ui/Container";
import { formatDate } from "@/lib/utils";
import { getBlogBySlug } from "@/services/blogs.service";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  if (!blog) return { title: "Post not found" };
  return {
    title: blog.metaTitle || blog.title,
    description: blog.metaDescription || blog.excerpt || undefined,
    alternates: blog.canonicalUrl ? { canonical: blog.canonicalUrl } : undefined,
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  if (!blog) notFound();

  const tags = blog.tags.map((t) => t.tag);

  return (
    <article className="bg-white pb-20">
      <Container className="max-w-[1100px] pt-8">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
          <Link href="/" className="font-semibold text-navy-900 hover:underline">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/blogs" className="font-semibold text-navy-900 hover:underline">Blogs</Link>
          <span className="mx-2">/</span>
          <span className="text-slate-500">{blog.title}</span>
        </nav>
        <Link href="/blogs" className="mt-5 inline-flex items-center gap-1.5 font-semibold text-navy-600 hover:underline">
          <ArrowLeft size={16} /> Back to all posts
        </Link>

        <BlogImage
          src={blog.featuredImage}
          alt={blog.imageAlt ?? blog.title}
          className="mt-6 aspect-[16/7] w-full rounded-t-xl object-cover"
        />

        <div className="px-1 pt-8 sm:px-6">
          <p className="text-sm text-slate-600">
            {formatDate(blog.publishedAt, "gb")} · {blog.readingTime} min read
            {blog.author && <> · By {blog.author.fullName}</>}
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-tight text-navy-900 sm:text-4xl lg:text-[44px]">{blog.title}</h1>
          {blog.excerpt && <p className="mt-5 text-lg leading-relaxed text-slate-700">{blog.excerpt}</p>}

          <div className="mt-8">
            <RichContent doc={blog.content} />
          </div>

          {(blog.category || tags.length > 0) && (
            <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-6 text-sm">
              {blog.category && <span className="rounded-full bg-navy-900 px-3 py-1 font-semibold text-white">{blog.category.name}</span>}
              {tags.map((t) => (
                <span key={t.id} className="rounded-full bg-ice-50 px-3 py-1 text-navy-700">#{t.name}</span>
              ))}
            </div>
          )}
        </div>
      </Container>
    </article>
  );
}
