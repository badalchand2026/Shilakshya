import { getTexts } from "@/lib/site-content";
import { CheckCircle2 } from "lucide-react";
import ContactForm from "@/components/forms/ContactForm";
import Reveal from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import ContactInfoCards from "./ContactInfoCards";

const reasons = [
  "Expert team with 5+ years experience",
  "Transparent pricing with no hidden fees",
  "Award-winning designs and construction",
  "Full-service approach from concept to completion",
];

/** "Get a Free Quote": the enquiry form beside a photo panel, with call / email / visit cards underneath. */
export default async function QuoteSection() {
  const t = await getTexts();
  return (
    <section id="get-a-quote" className="relative scroll-mt-36 overflow-hidden bg-linear-to-br from-slate-50 to-blue-50 py-14 md:py-24">
      <div aria-hidden className="absolute left-1/4 top-0 h-64 w-64 animate-float rounded-full bg-blue-300 opacity-10 blur-3xl" />
      <div aria-hidden className="absolute bottom-0 right-1/4 h-80 w-80 animate-float rounded-full bg-indigo-300 opacity-10 blur-3xl" style={{ animationDelay: "-5s" }} />

      <Container className="relative">
        <Reveal className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-xl lg:flex-row">
          <div className="w-full p-6 md:p-10 lg:w-7/12 xl:p-16">
            <h2 className="mb-2 text-3xl font-bold text-slate-800 md:text-4xl">
              Get a <span className="bg-linear-to-r from-gold-500 to-[#8a6c14] bg-clip-text text-transparent">Free Quote</span>
            </h2>
            <div className="mb-6 h-1 w-60 bg-navy-900" />
            <p className="mb-8 text-slate-600">
              {t("quote.intro")}
            </p>
            <ContactForm />
          </div>

          {/* Desktop photo panel */}
          <div className="relative hidden bg-slate-100 lg:block lg:w-5/12">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/sections/quote-interior.jpg" alt="Architectural Design Consultation" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-blue-900/85 to-transparent p-8 md:p-12">
              <h3 className="mb-4 text-2xl font-bold text-white md:text-3xl">Why Choose Us?</h3>
              <ul className="space-y-3 text-white">
                {reasons.map((reason, index) => (
                  <Reveal as="li" key={reason} direction="left" delay={300 + index * 120} className="flex items-start">
                    <CheckCircle2 size={20} className="mr-2 mt-0.5 shrink-0 text-blue-300" aria-hidden />
                    <span>{reason}</span>
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>

          {/* Mobile photo strip */}
          <div className="relative h-64 overflow-hidden lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/sections/quote-interior.jpg" alt="Architectural Design Consultation" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-blue-900/85 to-transparent p-6">
              <h3 className="mb-2 text-xl font-bold text-white">Quality Design &amp; Construction</h3>
              <p className="text-sm text-white/90">Award-winning architectural solutions tailored to your needs</p>
            </div>
          </div>
        </Reveal>

        <div className="mt-16">
          <ContactInfoCards />
        </div>
      </Container>
    </section>
  );
}
