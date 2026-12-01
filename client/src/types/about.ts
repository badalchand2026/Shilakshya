// Shapes returned by GET /api/team-members and GET /api/statistics (server: TeamMember, Statistic models)
export type TeamMember = {
  id: string;
  name: string;
  position: string;
  bio: string;
  skills: string[];
  education: string | null;
  imageUrl: string;
  imageAlt: string | null;
  socialLinks: Record<string, string> | null; // e.g. { linkedin: "https://…", email: "mailto:…" }
  sortOrder: number;
};

export type Statistic = {
  id: string;
  value: string; // e.g. "200+"
  label: string; // e.g. "Happy Clients"
  sortOrder: number;
};
