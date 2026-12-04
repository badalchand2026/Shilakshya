import { getTexts } from "@/lib/site-content";
import Reveal from "@/components/motion/Reveal";

const photo = "h-[400px] w-full object-cover transition-transform duration-500 group-hover:scale-105";
const frame = "group overflow-hidden rounded-lg shadow-lg";

/** Opening statement with a four-photo mosaic of Shilakshya projects. */
export default async function AboutIntro() {
  const t = await getTexts();
  return (
    <section className="py-10 md:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-8 lg:px-16">
        <Reveal className="mb-12 text-center">
          <h2 className="$1 whitespace-pre-line">{t("about.intro.title")}</h2>
          <p className="mx-auto max-w-3xl text-lg leading-relaxed text-gray-600 md:text-xl">
            {t("about.intro.text")}
          </p>
        </Reveal>

        {/* eslint-disable @next/next/no-img-element */}
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
            <Reveal direction="left" className={`${frame} md:col-span-2`}>
              <img src="/images/about/mosaic-1.jpg" alt="Interior designers reviewing materials" loading="lazy" className={photo} />
            </Reveal>
            <Reveal direction="right" delay={150} className={frame}>
              <img src="/images/about/mosaic-2.jpg" alt="Modern living room with yellow accent chair" loading="lazy" className={photo} />
            </Reveal>
          </div>
          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
            <Reveal direction="left" className={frame}>
              <img src="/images/about/mosaic-3.jpg" alt="Modern dining room with yellow chairs" loading="lazy" className={photo} />
            </Reveal>
            <Reveal direction="right" delay={150} className={`${frame} md:col-span-2`}>
              <img src="/images/about/mosaic-4.jpg" alt="Material samples with wood and color swatches" loading="lazy" className={photo} />
            </Reveal>
          </div>
        </div>
        {/* eslint-enable @next/next/no-img-element */}
      </div>
    </section>
  );
}
