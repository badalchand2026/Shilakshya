"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import { assetUrl } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { GalleryItem } from "@/types/gallery";

const badge = "rounded bg-navy-900 px-2 py-1 font-heading text-xs font-medium uppercase tracking-wider text-white";

/** Photo grid with a full-screen viewer (click, arrow keys, Esc, backdrop click). */
export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [active, setActive] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const open = (index: number, trigger: HTMLElement) => {
    opener.current = trigger;
    setActive(index);
  };
  const close = useCallback(() => {
    setActive(null);
    opener.current?.focus();
  }, []);
  const step = useCallback(
    (dir: 1 | -1) => setActive((i) => (i === null ? i : (i + dir + items.length) % items.length)),
    [items.length],
  );

  // Keyboard controls, page scroll lock and initial focus while the viewer is open.
  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeBtn.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [active, close, step]);

  const current = active === null ? null : items[active];

  return (
    <>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <Reveal as="li" key={item.id} direction="zoom" delay={(index % 3) * 100}>
            <button
              type="button"
              onClick={(e) => open(index, e.currentTarget)}
              aria-label={`View ${item.title}`}
              className="group relative block aspect-4/3 w-full cursor-zoom-in overflow-hidden rounded-lg bg-ice-100 text-left shadow-lg transition-shadow hover:shadow-xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-gold-500"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={assetUrl(item.imageUrl)}
                alt={item.imageAlt ?? item.title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-2 bg-linear-to-t from-black/75 via-black/30 to-transparent p-4 pt-14">
                <span className={badge}>{item.category.name}</span>
                <span className="line-clamp-1 font-heading text-base font-semibold text-white">{item.title}</span>
              </span>
            </button>
          </Reveal>
        ))}
      </ul>

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/85 p-3 sm:p-6"
          onClick={close}
        >
          <div
            className="relative flex max-h-full w-full max-w-6xl animate-modal-in flex-col overflow-hidden rounded-lg bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeBtn}
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 rounded-full bg-black/55 p-1.5 text-white transition-colors hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-gold-500"
            >
              <X size={22} />
            </button>

            <div className="relative flex min-h-0 flex-1 items-center justify-center bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={current.id}
                src={assetUrl(current.imageUrl)}
                alt={current.imageAlt ?? current.title}
                className="max-h-[68vh] w-full animate-fade-in object-contain"
              />
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-2 text-white transition-colors hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-gold-500"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-2 text-white transition-colors hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-gold-500"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}
            </div>

            <div className="overflow-y-auto p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className={badge}>{current.category.name}</span>
                <span className="text-sm text-slate-500">
                  {(active ?? 0) + 1} / {items.length} · {formatDate(current.createdAt)}
                </span>
              </div>
              <h2 className="mt-3 text-xl font-semibold text-navy-900 sm:text-2xl">{current.title}</h2>
              {current.description && <p className="mt-2 leading-relaxed text-slate-700">{current.description}</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
