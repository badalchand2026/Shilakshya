"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Star, UserRound } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import { assetUrl } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Testimonial } from "@/types/testimonial";

/** "What Our Clients Say": one review at a time in a white card; arrows, dots and a 5-second auto-advance. */
export default function Testimonials({ testimonials, intro }: { testimonials: Testimonial[]; intro: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = testimonials.length;

  const next = useCallback(() => setActive((i) => (i + 1) % count), [count]);
  const prev = useCallback(() => setActive((i) => (i - 1 + count) % count), [count]);

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [paused, count, next, active]);

  if (count === 0) return null;

  return (
    <section className="flex flex-col items-center justify-center bg-[#e9e9e9] p-4 py-14 md:p-8 md:py-20">
      <div className="mx-auto w-full max-w-6xl">
        <Reveal className="mb-16 text-center">
          <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-5xl">
            What Our <span className="inline-block bg-linear-to-r from-gold-500 to-[#8a6c14] bg-clip-text text-transparent">Clients Say</span>
          </h2>
          <div className="mx-auto mb-6 h-1 w-60 bg-navy-900" />
          <p className="mx-auto max-w-3xl text-xl text-gray-900">
            {intro}
          </p>
        </Reveal>

        <Reveal
          delay={150}
          className="relative overflow-hidden rounded-2xl bg-white shadow-xl"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          role="region"
          aria-roledescription="carousel"
          aria-label="Client testimonials"
        >
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous testimonial"
                className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/80 p-2 text-navy-900 shadow-md transition-all duration-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-gold-500 md:left-6"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next testimonial"
                className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/80 p-2 text-navy-900 shadow-md transition-all duration-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-gold-500 md:right-6"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          <div className="w-full overflow-hidden">
            <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${active * 100}%)` }}>
              {testimonials.map((item, index) => (
                <figure key={item.id} aria-hidden={index !== active} className="w-full shrink-0 p-6 md:p-12">
                  <div className="flex flex-col items-center gap-6 md:flex-row md:gap-10">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-navy-900 bg-white md:h-24 md:w-24">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={assetUrl(item.logoImageUrl)}
                        alt={item.logoImageAlt ?? `${item.name} logo`}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="grow">
                      <div className="mb-3 flex" role="img" aria-label={`${item.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star key={i} size={18} className={i < item.rating ? "fill-yellow-500 text-yellow-500" : "text-gray-300"} aria-hidden />
                        ))}
                      </div>
                      <blockquote className="mb-4 text-lg italic text-gray-700">&ldquo;{item.content}&rdquo;</blockquote>
                      <figcaption className="flex items-center">
                        <span className="mr-4 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-navy-900 bg-white text-navy-900">
                          {item.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={assetUrl(item.imageUrl)} alt={item.imageAlt ?? item.name} loading="lazy" className="h-full w-full object-cover" />
                          ) : (
                            <UserRound size={24} aria-hidden />
                          )}
                        </span>
                        <span>
                          <span className="block font-bold text-navy-900">{item.name}</span>
                          <span className="block text-sm text-gray-500">{item.role}</span>
                        </span>
                      </figcaption>
                    </div>
                  </div>
                </figure>
              ))}
            </div>
          </div>

          {count > 1 && (
            <div className="flex justify-center gap-2 p-4">
              {testimonials.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Go to testimonial ${index + 1}`}
                  aria-current={index === active}
                  className={cn("h-2 rounded-full transition-all duration-300", index === active ? "w-6 bg-navy-900" : "w-2 bg-gray-300")}
                />
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
