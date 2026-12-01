import { api } from "@/lib/api";
import { fallbackTeam } from "@/data/team-fallback";
import type { TeamMember } from "@/types/about";

// Until the admin has added this many team members, the site shows the default leadership team.
const MIN_MEMBERS = 3;

// Public endpoint: GET /api/team-members  (published members, ordered by the admin's sort order)
export async function getTeamMembers(): Promise<TeamMember[]> {
  try {
    const { data } = await api<{ teamMembers: TeamMember[] }>("/team-members", { next: { revalidate: 60 } } as RequestInit);
    if (data.teamMembers.length >= MIN_MEMBERS) return data.teamMembers;
  } catch {
    // API unreachable: fall through to the default team
  }
  return fallbackTeam;
}
