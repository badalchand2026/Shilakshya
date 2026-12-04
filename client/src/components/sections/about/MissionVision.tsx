import { getTexts } from "@/lib/site-content";
import { Award, ChartColumn, Clock, Leaf, Lightbulb, Shield, Target, TrendingUp, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Reveal from "@/components/motion/Reveal";

type Point = { icon: LucideIcon; text: string };

const mission: Point[] = [
  { icon: Shield, text: "Safety as our top priority" },
  { icon: Users, text: "Client-focused approach" },
  { icon: Award, text: "Excellence in construction" },
];

const vision: Point[] = [
  { icon: TrendingUp, text: "Long-term sustainable growth" },
  { icon: Award, text: "Community transformation" },
  { icon: Users, text: "Industry leadership" },
];

const values: { icon: LucideIcon; title: string; desc: string }[] = [
  { icon: Shield, title: "Integrity", desc: "We conduct business with honesty and transparency in all our dealings." },
  { icon: Users, title: "Teamwork", desc: "We collaborate effectively to deliver outstanding results." },
  { icon: Award, title: "Excellence", desc: "We strive for the highest quality in every aspect of our work." },
  { icon: Clock, title: "Reliability", desc: "We deliver on our promises, on time and within budget." },
  { icon: Lightbulb, title: "Innovation", desc: "We embrace new technologies and methods to improve outcomes." },
  { icon: Leaf, title: "Sustainability", desc: "We prioritize environmentally responsible practices." },
];

function Heading({ lead, gold, children }: { lead: string; gold: string; children?: React.ReactNode }) {
  return (
    <Reveal className="mb-16 text-center">
      <h2 className="mb-4 text-4xl font-bold text-gray-900">
        {lead} <span className="bg-linear-to-r from-gold-500 to-[#8a6c14] bg-clip-text text-transparent">{gold}</span>
      </h2>
      <div className="mx-auto mb-6 h-1 w-60 bg-navy-900" />
      {children}
    </Reveal>
  );
}

function Card({ icon: Icon, title, text, points }: { icon: LucideIcon; title: string; text: string; points: Point[] }) {
  return (
    <article className="h-full overflow-hidden rounded-lg bg-white shadow-lg transition duration-300 hover:scale-105">
      <div className="flex justify-center bg-navy-900 py-4 text-white">
        <Icon size={60} strokeWidth={1.5} aria-hidden />
      </div>
      <div className="p-6">
        <h3 className="mb-4 text-2xl font-bold text-gray-900">{title}</h3>
        <p className="mb-4 leading-relaxed text-gray-900">{text}</p>
        <ul className="space-y-2">
          {points.map(({ icon: PointIcon, text: label }) => (
            <li key={label} className="flex items-center">
              <span className="mr-3 rounded-full bg-navy-900 p-2 text-white">
                <PointIcon size={20} aria-hidden />
              </span>
              <span className="text-gray-700">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/** "Our Mission & Vision" cards followed by the six core values. */
export default async function MissionVision() {
  const t = await getTexts();
  return (
    <section className="bg-gray-50 py-10">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Heading lead="Our" gold="Mission & Vision">
          <p className="mx-auto max-w-3xl text-xl text-gray-900">
            Building excellence through quality craftsmanship,
            <br /> innovative solutions, and unwavering integrity.
          </p>
        </Heading>

        <div className="mb-16 grid gap-10 md:grid-cols-2">
          <Reveal direction="left">
            <Card
              icon={Target}
              title="Our Mission"
              text={t("about.mission.text")}
              points={mission}
            />
          </Reveal>
          <Reveal direction="right" delay={150}>
            <Card
              icon={ChartColumn}
              title="Our Vision"
              text={t("about.vision.text")}
              points={vision}
            />
          </Reveal>
        </div>

        <Heading lead="Our" gold="Core Values" />

        <ul className="grid grid-cols-1 gap-6 text-center md:grid-cols-3">
          {values.map(({ icon: Icon, title, desc }, index) => (
            <Reveal
              as="li"
              key={title}
              direction="zoom"
              delay={(index % 3) * 120}
              className="group rounded-lg bg-white p-6 shadow-md transition-all duration-300 hover:scale-105 hover:bg-green-900"
            >
              <div className="mb-4 flex justify-center text-green-900 transition-all duration-300 group-hover:text-white">
                <Icon size={32} aria-hidden />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900 transition-all duration-300 group-hover:text-white">{title}</h3>
              <p className="text-gray-600 transition-all duration-300 group-hover:text-white">{desc}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
