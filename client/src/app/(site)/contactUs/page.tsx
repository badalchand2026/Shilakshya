import { getTexts, pageMetadata } from "@/lib/site-content";
import ContactForm from "@/components/forms/ContactForm";
import Reveal from "@/components/motion/Reveal";
import ContactInfoCards from "@/components/sections/contact/ContactInfoCards";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import { siteConfig } from "@/config/site";

export async function generateMetadata() {
  return pageMetadata("contactUs");
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const t = await getTexts();
  return (
    <>
      <PageHeader title="Contact Us" />

      <div className="bg-ice-50 pb-16">
        <Container className="-mt-0 pt-8">
          <ContactInfoCards />

          <Reveal delay={150} className="mt-10 grid overflow-hidden rounded-2xl bg-white shadow-xl lg:grid-cols-2">
            <div className="p-6 sm:p-10 lg:p-14">
              <h2 className="inline-block border-b-4 border-navy-900 pb-2 text-3xl font-bold sm:text-4xl">
                Contact <span className="text-gold-600">Us</span>
              </h2>
              <p className="mb-8 mt-6 text-navy-700">
                {t("quote.intro")}
              </p>
              <ContactForm defaultService={service?.slice(0, 100) ?? ""} />
            </div>

            <div className="min-h-[360px] bg-slate-200">
              <iframe
                src={siteConfig.mapEmbedUrl}
                title="Shilakshya Griha Nirman location"
                className="h-full min-h-[360px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </Reveal>
        </Container>
      </div>
    </>
  );
}
