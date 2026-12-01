import { getTexts, pageMetadata } from "@/lib/site-content";
import Link from "next/link";
import QuoteBanner from "@/components/sections/common/QuoteBanner";
import QuoteSection from "@/components/sections/contact/QuoteSection";
import WhyChooseUs from "@/components/sections/home/WhyChooseUs";
import LatestProjects from "@/components/sections/projects/LatestProjects";
import ServicesExplorer from "@/components/sections/services/ServicesExplorer";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import { getProjectShowcase } from "@/services/projects.service";
import { getServices } from "@/services/services.service";
import { getWhyChooseUs } from "@/services/whyChooseUs.service";

export async function generateMetadata() {
  return pageMetadata("service");
}

export const revalidate = 60;

export default async function ServicesPage() {
  const t = await getTexts();
  const [services, showcase, whyChooseUs] = await Promise.all([getServices(), getProjectShowcase(12), getWhyChooseUs(6)]);

  return (
    <>
      <PageHeader title="Services" image="/images/banners/service-banner.png" overlay="bg-black/30" />

      <section className="bg-linear-to-b from-gray-50 to-gray-100 py-12 pb-20">
        <Container>
          {services.length > 0 ? (
            <ServicesExplorer services={services} />
          ) : (
            <div className="py-16 text-center">
              <p className="text-xl text-slate-500">Our services are being updated. Please check back soon.</p>
              <Link href="#get-a-quote" className="mt-5 inline-block font-heading font-semibold text-navy-600 underline hover:text-navy-900">
                Contact us for a free consultation
              </Link>
            </div>
          )}
        </Container>
      </section>

      <QuoteBanner />
      <LatestProjects projects={showcase.projects} categories={showcase.categories} intro={t("home.projects.intro")} />
      <WhyChooseUs items={whyChooseUs} />
      <QuoteSection />
    </>
  );
}
