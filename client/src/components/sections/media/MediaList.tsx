import Reveal from "@/components/motion/Reveal";
import type { MediaCoverage } from "@/types/media";

/** Two-column list of further coverage. */
export default function MediaList({ items }: { items: MediaCoverage[] }) {
  return (
    <div className="mt-9 grid gap-x-14 md:grid-cols-2">
      {items.map((item, index) => (
        <Reveal key={item.id} delay={(index % 2) * 100}>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col gap-2 border-t border-slate-300 py-6 focus-visible:outline-3 focus-visible:outline-gold-500"
          >
            <span className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-gold-600">{item.name}</span>
            <h3 className="font-serif text-lg font-bold leading-snug text-navy-900 transition-colors group-hover:text-gold-600 sm:text-xl lg:text-[19px]">
              {item.headline}
            </h3>
          </a>
        </Reveal>
      ))}
    </div>
  );
}
