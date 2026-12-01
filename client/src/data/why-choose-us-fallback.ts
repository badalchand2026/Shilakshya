import type { WhyChooseUsItem } from "@/types/project";

// Shown on the site until the admin has added at least 4 "Why Choose Us" points (same six points as the live site).
export const fallbackWhyChooseUs: WhyChooseUsItem[] = [
  { id: "f1", icon: "cog", title: "Best In Industry", description: "We build the future while honoring Nepal's roots", features: [], color: "#041e42", sortOrder: 1 },
  { id: "f2", icon: "award", title: "Award Winning", description: "We deliver exceptional value with integrity and safety", features: [], color: "#041e42", sortOrder: 2 },
  { id: "f3", icon: "users", title: "Happy Clients", description: "We build lasting relationships", features: [], color: "#041e42", sortOrder: 3 },
  { id: "f4", icon: "user-check", title: "Professional Staff", description: "We offer comprehensive expertise", features: [], color: "#041e42", sortOrder: 4 },
  { id: "f5", icon: "square-check", title: "Quality Assurance", description: "We prioritize quality and sustainability", features: [], color: "#041e42", sortOrder: 5 },
  { id: "f6", icon: "phone", title: "24/7 Support", description: "We bring knowledge and innovation to every project", features: [], color: "#041e42", sortOrder: 6 },
];
