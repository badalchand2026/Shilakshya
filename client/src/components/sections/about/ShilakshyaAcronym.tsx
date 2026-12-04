"use client";

import { useEffect, useState } from "react";
import { BookOpen, Handshake, Landmark, Leaf, Lightbulb, Palette, Scale, ShieldCheck, Sprout, HardHat } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

// Blue and amber alternate, as on the live site. Full class names are written out so Tailwind can see them.
const blue = { bg: "bg-blue-50", border: "border-blue-500", text: "text-blue-600" };
const amber = { bg: "bg-amber-50", border: "border-amber-500", text: "text-amber-600" };

const letters: { letter: string; title: string; description: string; icon: LucideIcon; tone: typeof blue }[] = [
  { letter: "S", title: "Sustainability", description: "We are committed to eco-friendly practices and long-lasting, responsible construction.", icon: Leaf, tone: blue },
  { letter: "H", title: "Heritage", description: "We honor and integrate Nepal's rich cultural and architectural traditions.", icon: Landmark, tone: amber },
  { letter: "I", title: "Innovation", description: "We embrace modern design, technology, and smart solutions in every project.", icon: Lightbulb, tone: blue },
  { letter: "L", title: "Loyalty", description: "We build lasting relationships through trust, transparency, and dedication.", icon: Handshake, tone: amber },
  { letter: "A", title: "Accountability", description: "We take full responsibility for our work, delivering on promises with integrity.", icon: ShieldCheck, tone: blue },
  { letter: "K", title: "Knowledge", description: "We bring expert insights in design, consulting, and construction to every endeavor.", icon: BookOpen, tone: amber },
  { letter: "S", title: "Safety", description: "We prioritize the health and well-being of our team, clients, and communities.", icon: HardHat, tone: blue },
  { letter: "H", title: "Harmony", description: "We ensure balance between tradition and modernity, function and beauty.", icon: Scale, tone: amber },
  { letter: "Y", title: "Youth Empowerment", description: "We invest in and empower Nepal's young talent in construction and design.", icon: Sprout, tone: blue },
  { letter: "A", title: "Aesthetic Excellence", description: "We create visually stunning structures that reflect both culture and creativity.", icon: Palette, tone: amber },
];

/** The S-H-I-L-A-K-S-H-Y-A values: a letter row that cycles every 3 seconds, a spotlight panel and a card for each letter. */
export default function ShilakshyaAcronym() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setActive((i) => (i + 1) % letters.length), 3000);
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <section className="bg-gray-50 py-10">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-12 flex flex-wrap justify-center gap-3 md:gap-4" role="tablist" aria-label="What SHILAKSHYA stands for">
          {letters.map((item, index) => (
            <button
              key={`${item.letter}-${index}`}
              type="button"
              role="tab"
              aria-selected={active === index}
              aria-label={item.title}
              onClick={() => {
                setActive(index);
                setPaused(true);
              }}
              className={cn(
                "flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-2 font-heading text-2xl font-bold transition-all duration-300 md:h-20 md:w-20 md:text-3xl",
                active === index ? cn(item.tone.bg, item.tone.border, item.tone.text, "scale-110 shadow-lg") : "border-gray-200 bg-white hover:shadow-md",
              )}
            >
              {item.letter}
            </button>
          ))}
        </Reveal>

        <div className="relative mb-12 h-40 overflow-hidden" aria-live="polite">
          {letters.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={`${item.title}-panel`}
                aria-hidden={active !== index}
                className={cn(
                  "absolute inset-0 flex flex-col items-center justify-center rounded-xl p-6 transition-all duration-1000",
                  item.tone.bg,
                  active === index ? "z-10 opacity-100" : "z-0 opacity-0",
                )}
              >
                <div className="mb-3 flex items-center gap-3">
                  <span className="rounded-full bg-white p-3 shadow-md">
                    <Icon size={24} className={item.tone.text} aria-hidden />
                  </span>
                  <h3 className={cn("text-2xl font-bold", item.tone.text)}>{item.title}</h3>
                </div>
                <p className="max-w-2xl text-center text-gray-700">{item.description}</p>
              </div>
            );
          })}
        </div>

        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {letters.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal
                as="li"
                key={`${item.title}-card`}
                delay={(index % 3) * 110}
                className={cn("rounded-lg border-l-4 bg-white p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg", item.tone.border)}
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
              >
                <div className="flex items-start gap-4">
                  <span className="rounded-full bg-white p-3 shadow-sm">
                    <Icon size={24} className={item.tone.text} aria-hidden />
                  </span>
                  <div>
                    <div className="mb-2 flex items-center gap-2">
                      <span className={cn("font-heading text-2xl font-bold", item.tone.text)}>{item.letter}</span>
                      <h3 className="text-lg font-semibold">- {item.title}</h3>
                    </div>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ul>

        <div className="mt-12 text-center">
          <p className="inline-block rounded-lg bg-gray-800 px-6 py-3 text-lg font-medium text-white shadow-md">
            <span className="font-bold text-yellow-400">SHILAKSHYA</span> - Eternal Foundations. Cultural Roots. Modern Futures.
          </p>
        </div>
      </div>
    </section>
  );
}
