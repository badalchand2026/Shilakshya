import QuoteBanner from "@/components/sections/common/QuoteBanner";
import { getTexts, pageMetadata } from "@/lib/site-content";
import QuoteSection from "@/components/sections/contact/QuoteSection";
import AboutPreview from "@/components/sections/home/AboutPreview";
import Hero from "@/components/sections/home/Hero";
import PlanTools from "@/components/sections/home/PlanTools";
import ServicesPreview from "@/components/sections/home/ServicesPreview";
import Testimonials from "@/components/sections/home/Testimonials";
import MediaStrip from "@/components/sections/media/MediaStrip";
import LatestProjects from "@/components/sections/projects/LatestProjects";
import { getMediaCoverage } from "@/services/mediaCoverage.service";
import { getProjectShowcase } from "@/services/projects.service";
import { getServices } from "@/services/services.service";
import { getTestimonials } from "@/services/testimonials.service";

export async function generateMetadata() {
  return pageMetadata("home");
}

export const revalidate = 60;

export default async function HomePage() {
  const t = await getTexts();
  const [services, showcase, testimonials, media] = await Promise.all([
    getServices(),
    getProjectShowcase(12),
    getTestimonials(),
    getMediaCoverage(),
  ]);

  return (
    <>
      <Hero />
      <PlanTools />
      <AboutPreview heading={t("home.about.heading")} text={t("home.about.text")} />
      <ServicesPreview services={services} />
      <QuoteBanner />
      <LatestProjects projects={showcase.projects} categories={showcase.categories} intro={t("home.projects.intro")} />
      <Testimonials testimonials={testimonials} intro={t("home.testimonials.intro")} />
      <MediaStrip items={media} />
      <QuoteSection />
    </>
  );
}
