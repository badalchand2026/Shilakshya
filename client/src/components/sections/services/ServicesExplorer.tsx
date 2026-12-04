"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronRight, X } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import { assetUrl } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Service } from "@/types/service";
import ServiceIcon from "./ServiceIcon";

/** Category pills + service cards. A card expands in place to show the photo, description and benefits. */
export default function ServicesExplorer({ services }: { services: Service[] }) {
  const [category, setCategory] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const cards = useRef<Record<string, HTMLDivElement | null>>({});

  // Categories in the order the admin arranged the services.
  const categories = [...new Set(services.map((s) => s.category.trim()).filter(Boolean))];
  const visible = category === "all" ? services : services.filter((s) => s.category.trim() === category);

  const pill = "cursor-pointer rounded-full px-4 py-2 font-heading text-sm font-medium transition-all duration-300 md:text-lg";

  const toggle = (id: string) => {
    const next = openId === id ? null : id;
    setOpenId(next);
    if (next) requestAnimationFrame(() => cards.current[id]?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  const pick = (value: string) => {
    setCategory(value);
    setOpenId(null);
  };

  return (
    <>
      {categories.length > 1 && (
        <Reveal direction="fade" role="group" aria-label="Filter services by category" className="mb-12 flex flex-wrap justify-center gap-2 md:gap-4">
          <button
            type="button"
            onClick={() => pick("all")}
            aria-pressed={category === "all"}
            className={cn(pill, category === "all" ? "bg-navy-900 text-white shadow-md" : "bg-white text-slate-700 shadow-sm hover:bg-gray-100")}
          >
            All Services
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => pick(c)}
              aria-pressed={category === c}
              className={cn(pill, category === c ? "bg-navy-900 text-white shadow-md" : "bg-white text-slate-700 shadow-sm hover:bg-gray-100")}
            >
              {c}
            </button>
          ))}
        </Reveal>
      )}

      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
        {visible.map((service, index) => {
          const open = openId === service.id;
          return (
            // The grid cell reveals; the card inside keeps its own hover and expand transitions.
            <Reveal key={service.id} delay={(index % 3) * 110} className={cn(open && "md:col-span-2 lg:col-span-3")}>
            <div
              ref={(el) => {
                cards.current[service.id] = el;
              }}
              className="overflow-hidden rounded-xl bg-white shadow-md transition-all duration-500 hover:-translate-y-1 hover:shadow-lg"
            >
              {!open ? (
                <button
                  type="button"
                  onClick={() => toggle(service.id)}
                  aria-expanded={false}
                  className="block w-full cursor-pointer p-6 text-left focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-gold-500"
                >
                  <span className="mb-4 flex items-center">
                    <ServiceIcon title={service.title} />
                    <h3 className="font-heading text-xl font-bold text-slate-800">{service.title}</h3>
                  </span>
                  <span className="mb-4 block text-lg text-slate-900">{service.shortDescription}</span>
                  <span className="flex items-center text-xl text-green-900">
                    Learn more <ChevronRight size={16} className="ml-1" aria-hidden />
                  </span>
                </button>
              ) : (
                <div className="p-6">
                  <div className="mb-6 flex items-center justify-between gap-4">
                    <div className="flex items-center">
                      <ServiceIcon title={service.title} />
                      <h3 className="font-heading text-2xl font-bold text-slate-800">{service.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggle(service.id)}
                      aria-label={`Close ${service.title}`}
                      className="rounded-full bg-gray-100 p-2 transition-colors hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-gold-500"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="flex flex-col gap-8 md:flex-row">
                    <div className="md:w-1/2">
                      <div className="mb-4 overflow-hidden rounded-lg bg-ice-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={assetUrl(service.imageUrl)}
                          alt={service.imageAlt ?? service.title}
                          loading="lazy"
                          className="h-64 w-full object-cover"
                        />
                      </div>
                      <p className="whitespace-pre-line text-lg leading-relaxed text-slate-900">{service.description}</p>
                    </div>

                    <div className="md:w-1/2">
                      <h4 className="mb-3 font-heading text-xl font-semibold text-slate-800">Key Benefits</h4>
                      <ul className="space-y-3">
                        {service.benefits.map((benefit) => (
                          <li key={benefit} className="flex items-start">
                            <CheckCircle2 size={18} className="mr-2 mt-1 shrink-0 text-green-500" aria-hidden />
                            <span className="text-lg text-slate-900">{benefit}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-6 flex flex-wrap gap-3">
                        <Link
                          href={`/contactUs?service=${encodeURIComponent(service.title)}`}
                          className="rounded-lg bg-navy-900 px-5 py-2.5 text-lg font-medium text-white transition-colors hover:bg-gold-500 hover:text-navy-900"
                        >
                          Request This Service
                        </Link>
                        <Link
                          href={`/service/${service.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-navy-900 px-5 py-2.5 text-lg font-medium text-navy-900 transition-colors hover:bg-navy-900 hover:text-white"
                        >
                          View full details <ArrowRight size={18} aria-hidden />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            </Reveal>
          );
        })}
      </div>
    </>
  );
}
