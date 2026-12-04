import CountUp from "@/components/motion/CountUp";
import Reveal from "@/components/motion/Reveal";
import type { Statistic } from "@/types/about";

// Shown until the admin has published at least 4 statistics (same four numbers as the live site).
const defaults: Pick<Statistic, "id" | "value" | "label">[] = [
  { id: "s1", value: "200+", label: "Happy Clients" },
  { id: "s2", value: "70+", label: "Successful Projects" },
  { id: "s3", value: "100%", label: "Satisfaction Rate" },
  { id: "s4", value: "15+", label: "Team Members" },
];

// White numbers with a black outline, exactly as on the live site.
const outline = {
  color: "white",
  textShadow: "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 2px 0 #000, 2px 0 0 #000, 0 -2px 0 #000, -1px 0 0 #000",
};

/** Row of big numbers (happy clients, projects, …). */
export default function StatsRow({ stats }: { stats: Statistic[] }) {
  const items = stats.length >= 4 ? stats : defaults;
  return (
    <section className="py-12">
      <div className="mx-auto w-full max-w-6xl px-4">
        <dl className="flex flex-wrap justify-center gap-x-16 gap-y-8 text-center">
          {items.map((item, index) => (
            <Reveal key={item.id} direction="zoom" delay={index * 120} className="flex min-w-40 flex-1 flex-col-reverse">
              <dt className="mt-2 text-base font-bold text-gray-900 sm:text-2xl">{item.label}</dt>
              <dd className="font-heading text-5xl font-bold sm:text-6xl" style={outline}>
                <CountUp value={item.value} />
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
