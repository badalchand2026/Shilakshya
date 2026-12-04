import { BadgeCheck, CheckCircle2, icons } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import { fallbackWhyChooseUs } from "@/data/why-choose-us-fallback";
import type { WhyChooseUsItem } from "@/types/project";

// The admin stores a lucide icon name such as "drafting-compass"; turn it into the component name.
function iconFor(name: string) {
  const key = name
    .trim()
    .split(/[\s_-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
  return icons[key as keyof typeof icons] ?? BadgeCheck;
}

// Only accept simple CSS colours (#hex or a colour word) from the admin; anything else falls back to the brand navy.
const safeColor = (color: string) => (/^#[0-9a-f]{3,8}$/i.test(color.trim()) || /^[a-z]{3,20}$/i.test(color.trim()) ? color.trim() : "#041e42");

function Item({ item, side, index }: { item: WhyChooseUsItem; side: "left" | "right"; index: number }) {
  const Icon = iconFor(item.icon);
  const badge = (
    <span className="mt-6 flex h-12 w-12 shrink-0 items-center justify-center rounded text-white" style={{ backgroundColor: safeColor(item.color) }}>
      <Icon size={24} aria-hidden />
    </span>
  );
  const text = (
    <div className={`mt-6 grow ${side === "left" ? "md:text-right" : ""}`}>
      <h3 className="mb-2 font-heading text-xl font-bold text-navy-900">{item.title}</h3>
      <p className="text-gray-600">{item.description}</p>
      {item.features.length > 0 && (
        <ul className={`mt-3 space-y-1.5 text-sm text-slate-700 ${side === "left" ? "md:flex md:flex-col md:items-end" : ""}`}>
          {item.features.map((feature) => (
            <li key={feature} className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="shrink-0 text-green-600" aria-hidden /> {feature}
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  // Left column: text then icon on desktop. Right column (and mobile): icon then text.
  return (
    // Left column slides in from the left, right column from the right, one after another.
    <Reveal as="li" direction={side} delay={index * 130} className="mb-4 flex items-start gap-4 md:mb-12">
      <span className={side === "left" ? "md:hidden" : undefined}>{badge}</span>
      {text}
      {side === "left" && <span className="hidden md:block">{badge}</span>}
    </Reveal>
  );
}

/** "Why Choose Us": points on both sides of a worker photo. Uses the admin's items once there are at least 4, else the default six. */
export default function WhyChooseUs({ items }: { items: WhyChooseUsItem[] }) {
  const list = items.length >= 4 ? items : fallbackWhyChooseUs;
  const half = Math.ceil(list.length / 2);
  const left = list.slice(0, half);
  const right = list.slice(half);

  return (
    <section className="overflow-hidden bg-white px-4 py-14 md:px-8 md:py-20 lg:px-16">
      <div className="mx-auto w-full max-w-7xl">
        <Reveal className="mb-12 text-center">
          <h2 className="text-4xl font-bold text-navy-900 md:text-5xl">
            Why <span className="bg-linear-to-r from-gold-500 to-[#8a6c14] bg-clip-text text-transparent">Choose Us</span>
          </h2>
          <div className="mx-auto mt-5 h-1 w-48 bg-navy-900" />
        </Reveal>

        <div className="flex flex-col justify-between md:flex-row">
          <ul className="w-full md:w-1/3">
            {left.map((item, i) => (
              <Item key={item.id} item={item} side="left" index={i} />
            ))}
          </ul>

          <Reveal direction="zoom" delay={150} className="my-8 flex w-full items-center justify-center md:my-0 md:w-1/3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/sections/why-worker.png" alt="Construction worker with yellow helmet" loading="lazy" className="h-96 max-w-full" />
          </Reveal>

          <ul className="w-full md:w-1/3">
            {right.map((item, i) => (
              <Item key={item.id} item={item} side="right" index={i} />
            ))}
          </ul>
        </div>

        <Reveal direction="fade">
          <p className="mx-auto mt-8 max-w-2xl text-center text-lg font-bold text-gray-900 md:mt-12">
            We are driven by strong core values and invest in Nepal&apos;s future while striving for aesthetic excellence.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
