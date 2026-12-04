import Link from "next/link";
import { ChevronRight } from "lucide-react";
import BlogImage from "@/components/ui/BlogImage";
import { formatDate } from "@/lib/utils";
import type { BlogSummary } from "@/types/blog";

export default function BlogCard({ blog }: { blog: BlogSummary }) {
  const href = `/blog/${blog.slug}`;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
      <Link href={href} tabIndex={-1} aria-hidden className="block overflow-hidden">
        <BlogImage
          src={blog.featuredImage}
          alt={blog.imageAlt ?? blog.title}
          className="aspect-[4/3.3] w-full object-cover transition-transform duration-500 hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <time dateTime={blog.publishedAt ?? undefined} className="text-sm text-slate-600">
          {formatDate(blog.publishedAt)}
        </time>
        <h2 className="mt-3 text-xl font-semibold leading-snug text-navy-900">
          <Link href={href} className="hover:text-navy-600">
            {blog.title}
          </Link>
        </h2>
        {blog.excerpt && <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-slate-700">{blog.excerpt}</p>}
        <Link
          href={href}
          className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-md bg-navy-900 px-5 py-2.5 font-heading text-[15px] font-medium text-white transition-colors hover:bg-navy-700"
        >
          Read More <ChevronRight size={16} />
        </Link>
      </div>
    </article>
  );
}
