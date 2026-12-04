import { getTexts } from "@/lib/site-content";
import { Facebook, Instagram, Linkedin, Mail, Twitter } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import { assetUrl } from "@/lib/api";
import type { TeamMember } from "@/types/about";

const socials: Record<string, { icon: LucideIcon; label: string; bg: string }> = {
  linkedin: { icon: Linkedin, label: "LinkedIn", bg: "bg-blue-600" },
  twitter: { icon: Twitter, label: "Twitter", bg: "bg-sky-500" },
  instagram: { icon: Instagram, label: "Instagram", bg: "bg-pink-600" },
  facebook: { icon: Facebook, label: "Facebook", bg: "bg-blue-800" },
  email: { icon: Mail, label: "Email", bg: "bg-navy-900" },
};

// Links come from the admin, so only web and mail links are allowed.
const safeLink = (url: string) => /^(https?:\/\/|mailto:)/i.test(url.trim());

function MemberCard({ member }: { member: TeamMember }) {
  const links = Object.entries(member.socialLinks ?? {}).filter(([name, url]) => name in socials && safeLink(url));

  return (
    <article className="grid overflow-hidden rounded-[18px] border border-navy-900/10 bg-white shadow-[0_12px_32px_rgba(15,23,42,0.1)] transition-all duration-300 hover:-translate-y-1.5 hover:border-navy-900 hover:shadow-[0_20px_46px_rgba(15,23,42,0.16)] md:min-h-80 md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="flex items-center justify-center bg-linear-to-br from-navy-900 to-[#0a3160] p-5 md:p-7">
        <div className="h-80 w-full max-w-90 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-[0_10px_28px_rgba(0,0,0,0.18)] md:h-55 md:max-w-none lg:h-65">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={assetUrl(member.imageUrl)}
            alt={member.imageAlt ?? member.name}
            loading="lazy"
            className="block h-full w-full object-cover object-top"
          />
        </div>
      </div>

      <div className="flex flex-col items-center justify-center px-5 pb-8 pt-6 text-center md:items-start md:px-8 md:py-7 md:text-left lg:px-10 lg:py-9">
        <h3 className="mb-1.5 text-2xl font-bold leading-tight text-navy-900 lg:text-[29px]">{member.name}</h3>
        <p className="mb-3.5 text-base font-semibold text-navy-900 lg:text-[17px]">{member.position}</p>
        <p className="mb-4.5 text-sm leading-[1.7] text-[#2a2a2a] lg:text-[15px] lg:leading-[1.75]">{member.bio}</p>

        {links.length > 0 && (
          <ul className="flex gap-3">
            {links.map(([name, url]) => {
              const { icon: Icon, label, bg } = socials[name];
              return (
                <li key={name}>
                  <a
                    href={url.trim()}
                    {...(!url.startsWith("mailto:") && { target: "_blank", rel: "noopener noreferrer" })}
                    aria-label={`${member.name} on ${label}`}
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-white shadow-md transition-all hover:-translate-y-0.5 hover:scale-110 hover:shadow-lg ${bg}`}
                  >
                    <Icon size={18} aria-hidden />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </article>
  );
}

/** "Meet Our Team": one wide card per person, photo on a navy panel on the left. */
export default async function TeamSection({ members }: { members: TeamMember[] }) {
  const t = await getTexts();
  if (members.length === 0) return null;
  return (
    <section className="bg-white py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-16 text-center">
          <h2 className="mb-4 text-4xl font-bold text-gray-900">
            Meet <span className="bg-linear-to-r from-gold-500 to-[#8a6c14] bg-clip-text text-transparent">Our Team</span>
          </h2>
          <div className="mx-auto mb-6 h-1 w-60 bg-navy-900" />
          <p className="mx-auto max-w-3xl text-lg text-gray-600">
            {t("about.team.intro")}
          </p>
        </Reveal>

        <div className="mx-auto flex max-w-280 flex-col gap-6 md:gap-7.5">
          {members.map((member, index) => (
            <Reveal key={member.id} direction={index % 2 === 0 ? "left" : "right"}>
              <MemberCard member={member} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
