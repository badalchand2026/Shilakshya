import { getTexts } from "@/lib/site-content";
import Button from "@/components/ui/Button";

export default async function Hero() {
  const t = await getTexts();
  return (
    <section className="relative flex min-h-[calc(100vh-130px)] items-center justify-center overflow-hidden bg-navy-900 text-white">
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/videos/hero-poster.webp"
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src="/videos/hero.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-black/10" />

      <div className="relative z-10 mx-auto max-w-4xl animate-fade-in-down px-5 text-center">
        <h1 className="text-4xl font-bold drop-shadow-lg sm:text-5xl lg:text-[52px] lg:leading-tight">{t("home.hero.title")}</h1>
        <p className="mt-3 font-heading text-xl font-semibold drop-shadow-md sm:text-2xl lg:text-[28px]">
          {t("home.hero.subtitle")}
        </p>
        <p className="mx-auto mt-6 max-w-2xl text-base drop-shadow-sm sm:text-lg lg:text-[19px]">
          {t("home.hero.text")}
        </p>
        <Button href="/contactUs" variant="navy" className="mt-8 px-7 py-2.5 text-sm">
          {t("home.hero.button")}
        </Button>
      </div>
    </section>
  );
}
