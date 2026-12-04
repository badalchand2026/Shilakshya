import { getTexts } from "@/lib/site-content";
import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

type Step = { title: string; text: string; meta?: string[]; cta: string; href: string; final?: boolean; icon: string[] };

const steps: Step[] = [
  {
    title: "Know what it costs",
    text: "Plot size, floors and finish grade to a costed figure — room by room, before you commit to a budget.",
    meta: ["6 guided steps", "Residential, commercial & renovation", "Per sq ft and per aana"],
    cta: "Estimate cost",
    href: "/cost-calculator",
    icon: ["M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "M9 7h6", "M9 11h.01", "M12 11h.01", "M15 11h.01", "M9 15h.01", "M12 15h.01", "M15 15h.01"],
  },
  {
    title: "Know what you'll repay",
    text: "See what a home loan really costs you every month, and compare what the banks are publishing before you pick one.",
    meta: ["17 Nepali banks compared", "Rates from 8.50%", "Year-by-year schedule"],
    cta: "Calculate EMI",
    href: "/emi-calculator",
    icon: ["M12 3 3 8h18z", "M3 21h18", "M5 10v8", "M9 10v8", "M15 10v8", "M19 10v8"],
  },
  {
    title: "Have it checked",
    text: "Bring both figures to us. Our engineers check them against your own drawing and plot, so you commit to a number that holds.",
    cta: "Talk to our engineers",
    href: "/contactUs",
    final: true,
    icon: ["M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", "M8 8h8", "M8 12h5"],
  },
];

/** "Three steps before you break ground": a numbered path from cost, to loan, to a conversation with the engineers. */
export default async function PlanTools() {
  const t = await getTexts();
  return (
    <section id="plan-tools" className="scroll-mt-32 bg-linear-to-b from-white to-ice-50 px-4 pb-16 pt-14 max-sm:px-4 max-sm:pb-12 max-sm:pt-10">
      <div className="mx-auto max-w-270">
        <Reveal className="text-center">
          <h2 className="font-heading text-[clamp(24px,3.6vw,36px)] font-bold tracking-tight text-navy-900">{t("home.plan.title")}</h2>
          <div className="mx-auto mt-3.5 h-0.75 w-15 rounded-sm bg-gold-500" />
          <p className="mx-auto mt-3.5 max-w-165 text-[15.5px] leading-[1.65] text-[#5b7ba8]">
            {t("home.plan.intro")}
          </p>
        </Reveal>

        <ol className="mt-10.5 grid list-none grid-cols-3 gap-8.5 p-0 max-[880px]:mt-8.5 max-[880px]:grid-cols-1 max-[880px]:gap-0">
          {steps.map((step, index) => (
            <Reveal as="li" key={step.title} delay={index * 160} className="group flex">
              <Link
                href={step.href}
                className={cn(
                  "relative flex w-full flex-col items-start focus-visible:rounded-md focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-gold-500/45",
                  "max-[880px]:pb-7.5 max-[880px]:pl-15.5 max-[640px]:pl-14",
                  // vertical rail on small screens
                  "max-[880px]:before:absolute max-[880px]:before:bottom-0.5 max-[880px]:before:left-5 max-[880px]:before:top-12.5 max-[880px]:before:w-0.5 max-[880px]:before:bg-ice-100",
                  index === steps.length - 1 && "max-[880px]:pb-0 max-[880px]:before:hidden",
                )}
              >
                {/* numbered rail */}
                <span className="relative mb-5.5 flex h-11 w-full items-center after:absolute after:-right-8.5 after:left-11 after:top-1/2 after:-mt-px after:h-0.5 after:bg-ice-100 group-last:after:hidden max-[880px]:static max-[880px]:m-0 max-[880px]:h-auto max-[880px]:after:hidden">
                  <span
                    className={cn(
                      "relative z-1 inline-flex h-11 w-11 items-center justify-center rounded-full border-2 font-heading text-sm font-bold tracking-wide transition-colors max-[880px]:absolute max-[880px]:left-0 max-[880px]:top-0 max-[640px]:h-10 max-[640px]:w-10 max-[640px]:text-[13px]",
                      step.final
                        ? "border-navy-900 bg-navy-900 text-gold-500"
                        : "border-ice-100 bg-white text-navy-900 group-hover:border-gold-500",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </span>

                <span className="mb-4 inline-flex h-11.5 w-11.5 items-center justify-center rounded-xl bg-ice-50 text-navy-900 transition-colors group-hover:bg-navy-900 group-hover:text-gold-500 max-[880px]:hidden">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-5.75 w-5.75" aria-hidden>
                    {step.icon.map((d) => (
                      <path key={d} d={d} />
                    ))}
                  </svg>
                </span>

                <h3 className="mb-2 font-heading text-[19px] font-bold text-navy-900 max-[880px]:mt-2 max-[640px]:text-[17.5px]">{step.title}</h3>
                <p className="max-w-[36ch] text-[14.5px] leading-[1.65] text-[#5b7ba8] max-[880px]:max-w-[62ch]">{step.text}</p>
                {step.meta && <span className="mt-3 block text-[12.5px] font-semibold leading-[1.7] text-[#3c5e8e]">{step.meta.join(" · ")}</span>}

                <span className="mt-auto pt-5.5 max-[880px]:pt-4">
                  <span
                    className={cn(
                      "inline-flex items-center gap-2 whitespace-nowrap text-[13.5px] font-bold transition-colors",
                      step.final
                        ? "rounded-[10px] bg-navy-900 px-5.5 py-3 text-white group-hover:-translate-y-px group-hover:bg-[#0a3572] max-[640px]:w-full max-[640px]:justify-center"
                        : "border-b-2 border-gold-500 pb-0.75 text-navy-900 group-hover:text-[#0a3572]",
                    )}
                  >
                    {step.cta}
                    <span className="inline-block h-4 w-4 flex-none leading-none transition-transform group-hover:translate-x-1" aria-hidden>
                      →
                    </span>
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ol>

        <Reveal direction="fade" delay={300}>
          <p className="mx-auto mt-9.5 max-w-[62ch] text-center text-[13.5px] leading-[1.6] text-[#5b7ba8] max-[640px]:mt-7.5 max-[640px]:text-left">
            Both calculators are free, need no sign-up and take about two minutes.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
