import { getTexts } from "@/lib/site-content";
import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";

/** Bright interior photo with the company promise and a centred button that scrolls to the quote form (#get-a-quote). */
export default async function QuoteBanner() {
  const t = await getTexts();
  return (
    <section
      className="relative flex min-h-80 items-center bg-slate-200 bg-cover bg-center md:min-h-107.5"
      style={{ backgroundImage: "url('/images/sections/quote-banner.jpg')" }}
    >
      {/* Soft dark layer so the white text stays readable on the bright photo */}
      <div aria-hidden className="absolute inset-0 bg-black/30" />
      <Container className="relative flex flex-col items-center gap-8 py-16 text-center">
        <Reveal as="h2" className="max-w-3xl text-2xl font-bold leading-relaxed text-white drop-shadow-md md:text-4xl">
          {t("banner.quote.text")}
        </Reveal>
        <Reveal direction="zoom" delay={200}>
          <Link
            href="#get-a-quote"
            className="block rounded-xl bg-navy-900 px-8 py-4 font-heading text-sm font-semibold text-white shadow-md transition duration-300 hover:scale-105 hover:bg-gold-500 hover:text-navy-900 hover:shadow-lg md:text-lg"
          >
            Get a Quote
          </Link>
        </Reveal>
      </Container>
    </section>
  );
}
