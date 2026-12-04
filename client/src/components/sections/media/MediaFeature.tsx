import Reveal from "@/components/motion/Reveal";
import { assetUrl } from "@/lib/api";
import type { MediaCoverage } from "@/types/media";

/** Centered lead story with a wide photo. */
export default function MediaFeature({ item }: { item: MediaCoverage }) {
  const hasImage = Boolean(item.imageUrl);
  return (
    <Reveal>
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block text-center focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-gold-500"
    >
      <p className="mb-4 font-heading text-xs font-bold uppercase tracking-[0.2em] text-gold-600">Featured coverage · {item.name}</p>
      <h2 className="mx-auto mb-5 max-w-4xl font-serif text-3xl font-bold leading-snug text-navy-900 sm:text-4xl lg:text-[46px] lg:leading-[1.22]">
        {item.headline}
      </h2>
      {item.excerpt && <p className="mx-auto mb-8 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg lg:text-[18.5px]">{item.excerpt}</p>}

      {hasImage ? (
        <div className="relative overflow-hidden rounded-md bg-navy-700">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={assetUrl(item.imageUrl)}
            alt={item.imageAlt ?? item.headline}
            className="block h-52 w-full object-cover object-[center_35%] transition-transform duration-700 group-hover:scale-[1.03] sm:h-72 lg:h-[340px]"
          />
          <span className="absolute bottom-4 right-4 rounded-md bg-navy-900/90 px-4 py-3 font-heading text-[13px] font-bold text-white transition-colors group-hover:bg-gold-500 group-hover:text-navy-900">
            Read the full story ↗
          </span>
        </div>
      ) : (
        <span className="inline-block rounded-md bg-navy-900 px-5 py-3 font-heading text-[13px] font-bold text-white transition-colors group-hover:bg-gold-500 group-hover:text-navy-900">
          Read the full story ↗
        </span>
      )}
    </a>
    </Reveal>
  );
}
