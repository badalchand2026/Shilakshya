import { getTexts } from "@/lib/site-content";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import type { Service } from "@/types/service";

// The admin does not store an icon, so an emoji is chosen from the words in the service title (as on the live site).
const emojis: [RegExp, string][] = [
  [/landscape/i, "🌿"],
  [/consult|concept/i, "🤝"],
  [/architect|engineering/i, "📐"],
  [/management|supervis/i, "👷"],
  [/contract|build/i, "🏗️"],
  [/renovat|remodel|repair/i, "🔨"],
  [/municipal|permit|drawing|approval/i, "📝"],
  [/interior|exterior|finish/i, "🎨"],
  [/quality|inspect/i, "✓"],
  [/handover|complete/i, "🔑"],
  [/support|maintenance|after/i, "🛠️"],
];
const emojiFor = (title: string) => emojis.find(([pattern]) => pattern.test(title))?.[1] ?? "🏗️";

/** "Our Services": every service as a navy-headed card; each links to its own page. */
export default async function ServicesPreview({ services }: { services: Service[] }) {
  const t = await getTexts();
  if (services.length === 0) return null;
  return (
    <section id="services" className="relative w-full overflow-hidden bg-linear-to-b from-white to-slate-100 py-12 md:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <Reveal className="mb-12 text-center md:mb-16">
          <h2 className="mb-4 text-3xl font-bold text-slate-800 md:text-5xl">
            Our <span className="inline-block bg-linear-to-r from-gold-500 to-[#8a6c14] bg-clip-text text-transparent">Services</span>
          </h2>
          <div className="mx-auto mb-6 h-1 w-60 bg-navy-900" />
          <p className="mx-auto max-w-2xl px-4 text-base text-slate-600 md:text-lg">
            {t("home.services.intro")}
          </p>
        </Reveal>

        <ul className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal as="li" key={service.id} delay={(index % 3) * 120} className="h-full">
              <article className="flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-lg transition-all duration-300 hover:scale-105">
                <div className="flex items-center justify-between bg-navy-900 p-4 text-white md:p-6">
                  <h3 className="line-clamp-2 font-heading text-lg font-bold md:text-xl">{service.title}</h3>
                  <span className="ml-2 shrink-0 text-2xl md:text-3xl" aria-hidden>
                    {emojiFor(service.title)}
                  </span>
                </div>
                <div className="flex grow flex-col p-4 md:p-6">
                  <p className="line-clamp-4 grow text-base text-slate-900 md:text-lg">{service.description}</p>
                  <div className="mt-auto border-t border-slate-100 pt-4">
                    <Link
                      href={`/service/${service.slug}`}
                      className="inline-flex items-center font-medium text-green-900 transition-colors hover:text-blue-700"
                    >
                      Learn more <ArrowRight size={18} className="ml-1" aria-hidden />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
