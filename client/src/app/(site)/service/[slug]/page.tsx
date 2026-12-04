import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ChevronRight } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import ServiceIcon from "@/components/sections/services/ServiceIcon";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import { assetUrl } from "@/lib/api";
import { siteConfig } from "@/config/site";
import { getServiceBySlug, getServices } from "@/services/services.service";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service not found" };
  return {
    title: service.title,
    description: service.shortDescription,
    openGraph: { title: service.title, description: service.shortDescription, images: [assetUrl(service.imageUrl)] },
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const [service, all] = await Promise.all([getServiceBySlug(slug), getServices()]);
  if (!service) notFound();

  const related = all.filter((s) => s.slug !== service.slug).slice(0, 3);

  return (
    <>
      <PageHeader title={service.title} subtitle={service.shortDescription} image="/images/banners/service-banner.png" overlay="bg-black/30" />

      <section className="bg-white py-12 lg:py-16">
        <Container>
          <Link href="/service" className="mb-8 inline-flex items-center gap-2 font-heading font-semibold text-navy-600 hover:text-navy-900">
            <ArrowLeft size={18} aria-hidden /> All services
          </Link>

          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
            <Reveal direction="left">
              <div className="overflow-hidden rounded-xl bg-ice-100 shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={assetUrl(service.imageUrl)} alt={service.imageAlt ?? service.title} className="aspect-4/3 w-full object-cover" />
              </div>
              <div className="mt-8 flex items-center">
                <ServiceIcon title={service.title} />
                <h2 className="font-heading text-2xl font-bold text-navy-900">About this service</h2>
              </div>
              <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-slate-700">{service.description}</p>
            </Reveal>

            <Reveal as="aside" direction="right" delay={150} className="h-fit rounded-xl bg-ice-50 p-6 sm:p-8 lg:sticky lg:top-28">
              {service.category.trim() && (
                <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-gold-600">{service.category.trim()}</p>
              )}
              <h3 className="mt-2 font-heading text-2xl font-bold text-navy-900">Key Benefits</h3>
              <ul className="mt-5 space-y-3">
                {service.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start">
                    <CheckCircle2 size={20} className="mr-2.5 mt-0.5 shrink-0 text-green-600" aria-hidden />
                    <span className="text-lg text-slate-800">{benefit}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href={`/contactUs?service=${encodeURIComponent(service.title)}`} variant="navy" className="px-6 py-3">
                  Request This Service
                </Button>
                <a
                  href={`tel:${siteConfig.phone.replace(/\s/g, "")}`}
                  className="inline-block rounded-md border border-navy-900 px-6 py-3 font-semibold text-navy-900 transition-colors hover:bg-navy-900 hover:text-white"
                >
                  Call {siteConfig.phone.replace("+977 ", "")}
                </a>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="bg-gray-50 py-12 lg:py-16">
          <Container>
            <h2 className="mb-8 text-center font-heading text-3xl font-bold text-navy-900">Other services</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={index * 120} className="h-full">
                <Link href={`/service/${item.slug}`} className="group block h-full rounded-xl bg-white p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <span className="mb-4 flex items-center">
                    <ServiceIcon title={item.title} />
                    <span className="font-heading text-xl font-bold text-slate-800">{item.title}</span>
                  </span>
                  <span className="block text-lg text-slate-900">{item.shortDescription}</span>
                  <span className="mt-4 flex items-center text-xl text-green-900">
                    Learn more <ChevronRight size={16} className="ml-1 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
