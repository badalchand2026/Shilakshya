import { pageMetadata } from "@/lib/site-content";
import AboutIntro from "@/components/sections/about/AboutIntro";
import MissionVision from "@/components/sections/about/MissionVision";
import ShilakshyaAcronym from "@/components/sections/about/ShilakshyaAcronym";
import StatsRow from "@/components/sections/about/StatsRow";
import TeamSection from "@/components/sections/about/TeamSection";
import PageHeader from "@/components/ui/PageHeader";
import { getStatistics } from "@/services/statistics.service";
import { getTeamMembers } from "@/services/teamMembers.service";

export async function generateMetadata() {
  return pageMetadata("about-us");
}

export const revalidate = 60;

export default async function AboutPage() {
  const [stats, team] = await Promise.all([getStatistics(), getTeamMembers()]);

  return (
    <>
      <PageHeader title="About Us" image="/images/banners/about-banner.png" overlay="bg-black/30" />
      <AboutIntro />
      <StatsRow stats={stats} />
      <MissionVision />
      <ShilakshyaAcronym />
      <TeamSection members={team} />
    </>
  );
}
