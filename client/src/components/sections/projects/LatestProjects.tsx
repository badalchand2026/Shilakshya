"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import { assetUrl } from "@/lib/api";
import { cn, formatMonthYear } from "@/lib/utils";
import type { Project, ProjectCategory } from "@/types/project";

/** "Our Latest Projects": category pills + photo cards, filtered instantly in the browser. */
export default function LatestProjects({ projects, categories, intro }: { projects: Project[]; categories: ProjectCategory[]; intro: string }) {
  const [active, setActive] = useState("all");
  const visible = active === "all" ? projects : projects.filter((p) => p.category.slug === active);

  const pill = "cursor-pointer rounded-full px-6 py-2 font-heading text-sm font-medium transition-all duration-300 md:py-3 md:text-lg";

  return (
    <section id="latest-projects" className="relative overflow-hidden bg-white py-14 md:py-20">
      <div aria-hidden className="absolute left-0 top-0 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-100 opacity-20 blur-3xl" />
      <div aria-hidden className="absolute bottom-0 right-0 h-96 w-96 translate-x-1/3 translate-y-1/3 rounded-full bg-amber-100 opacity-20 blur-3xl" />

      <Container className="relative">
        <Reveal className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-slate-800 md:text-5xl">
            Our Latest <span className="bg-linear-to-r from-gold-500 to-[#8a6c14] bg-clip-text text-transparent">Projects</span>
          </h2>
          <div className="mx-auto mb-6 h-1 w-60 bg-navy-900" />
          <p className="mx-auto max-w-2xl text-lg text-slate-600">
            {intro}
          </p>
        </Reveal>

        {categories.length > 0 && (
          <Reveal
            direction="fade"
            delay={150}
            role="group"
            aria-label="Filter projects by category"
            className="mb-12 flex flex-wrap justify-center gap-2 md:gap-4"
          >
            <button
              type="button"
              onClick={() => setActive("all")}
              aria-pressed={active === "all"}
              className={cn(pill, active === "all" ? "scale-105 bg-navy-900 text-white shadow-md" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}
            >
              All Projects
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setActive(category.slug)}
                aria-pressed={active === category.slug}
                className={cn(pill, active === category.slug ? "scale-105 bg-navy-900 text-white shadow-md" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}
              >
                {category.name}
              </button>
            ))}
          </Reveal>
        )}

        {visible.length > 0 ? (
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
            {visible.map((project, index) => (
              <Reveal
                as="li"
                key={project.id}
                delay={(index % 3) * 120}
                className="group overflow-hidden rounded-xl bg-white shadow-md transition-all duration-500 hover:shadow-xl"
              >
                <div className="relative h-72 overflow-hidden bg-ice-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={assetUrl(project.imageUrl)}
                    alt={project.imageAlt ?? project.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute right-4 top-4 rounded-full bg-navy-900 px-3 py-1 font-heading text-sm font-medium text-white shadow-sm">
                    {project.category.name}
                  </span>
                  {project.title && (
                    <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/30 to-transparent p-5 pt-16 text-white">
                      <h3 className="font-heading text-lg font-semibold leading-snug">{project.title}</h3>
                      {project.completionDate && <p className="mt-1 text-sm text-white/85">Completed {formatMonthYear(project.completionDate)}</p>}
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </ul>
        ) : (
          <p className="py-16 text-center text-lg text-slate-600">No projects found in this category.</p>
        )}

        <Reveal className="mt-12 text-center">
          <Link
            href="/gallery"
            className="inline-flex items-center rounded-lg bg-navy-900 px-8 py-3 text-lg font-medium text-white shadow-md transition-all duration-300 hover:scale-105 hover:bg-slate-900 hover:shadow-lg"
          >
            View All Projects <ArrowRight size={20} className="ml-2" aria-hidden />
          </Link>
        </Reveal>
      </Container>
    </section>
  );
}
