"use client";

import Link from "next/link";
import { Autoplay, EffectCards } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import CountUp from "@/components/motion/CountUp";
import Reveal from "@/components/motion/Reveal";
import "swiper/css";
import "swiper/css/effect-cards";

const stats = [
  { value: "70+", label: "Projects Completed" },
  { value: "5+", label: "Years Experience" },
  { value: "15+", label: "Expert Team" },
  { value: "100%", label: "Client Satisfaction" },
];

const slides = Array.from({ length: 10 }, (_, i) => `/images/projects/showcase-${String(i + 1).padStart(2, "0")}.jpg`);

const gold = "bg-linear-to-r from-gold-500 to-[#8a6c14] bg-clip-text text-transparent";

/** "About Shilakshya": short story, four headline numbers and a stack of project photos that cycles by itself. */
export default function AboutPreview({ heading, text }: { heading: string; text: string }) {
  return (
    <section id="about-us" className="bg-slate-50 py-16">
      <div className="mx-auto w-full max-w-7xl px-4">
        <Reveal className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-black md:text-5xl">
            About <span className={`inline-block ${gold}`}>Shilakshya</span>
          </h2>
          <div className="mx-auto mb-6 h-1 w-60 bg-navy-900" />
        </Reveal>

        <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 lg:flex-row">
          <Reveal direction="left" className="w-full space-y-6 lg:w-1/2">
            <h3 className="text-2xl font-semibold text-slate-800 md:text-4xl">{heading}</h3>
            <p className="text-lg leading-relaxed text-slate-900">
              {text}
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-4">
              {stats.map((stat, index) => (
                <Reveal
                  key={stat.label}
                  direction="zoom"
                  delay={200 + index * 120}
                  className="flex flex-col-reverse rounded-lg bg-white p-6 shadow-md transition-transform duration-300 hover:scale-105"
                >
                  <dt className="font-medium text-slate-700">{stat.label}</dt>
                  <dd className={`mb-2 w-fit text-3xl font-bold ${gold}`}>
                    <CountUp value={stat.value} />
                  </dd>
                </Reveal>
              ))}
            </dl>

            <div className="pt-6">
              <Link
                href="/about-us"
                className="inline-block rounded-md bg-navy-900 px-8 py-3 font-semibold text-white transition duration-300 hover:scale-105 hover:shadow-lg"
              >
                Learn More
              </Link>
            </div>
          </Reveal>

          <Reveal direction="right" delay={150} className="w-full px-6 lg:w-1/2">
            <div className="mx-auto w-full max-w-md">
              <Swiper
                effect="cards"
                grabCursor
                modules={[EffectCards, Autoplay]}
                autoplay={{ delay: 2500, disableOnInteraction: false }}
                className="about-swiper"
                aria-label="Shilakshya project photos"
              >
                {slides.map((src, index) => (
                  <SwiperSlide key={src} className="about-swiper-slide">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Shilakshya project ${index + 1}`} loading={index < 2 ? "eager" : "lazy"} className="h-full w-full rounded-lg object-cover" />
                    <div className="absolute inset-0 flex items-end bg-linear-to-t from-black/70 to-transparent p-6">
                      <h4 className="text-xl font-bold text-white">Project Showcase {index + 1}</h4>
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
