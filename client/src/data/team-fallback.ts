import type { TeamMember } from "@/types/about";

// Shown on the site until the admin has added at least 3 team members (the three co-founders, as on the live site).
export const fallbackTeam: TeamMember[] = [
  {
    id: "fallback-sayan",
    name: "Sayan Pyakurel",
    position: "Co-Founder",
    bio: "Sayan is a civil engineer specializing in Site Operations and Supply Chain, blending technical engineering expertise with strategic business management through his MBA background. He brings valuable experience from complex infrastructure projects, including the hydropower sector, to streamline logistics, material sourcing, and labor management. At Shilakshya, Sayan leads site operations and supply chain management to ensure project timelines, resource efficiency, and smooth execution on the ground.",
    skills: ["Architecture", "Project Management", "Sustainable Design"],
    education: "B.Tech in Civil Engineering and MBA graduate",
    imageUrl: "/images/team/sayan-pyakurel.png",
    imageAlt: "Sayan Pyakurel, Co-Founder of Shilakshya",
    socialLinks: {
      linkedin: "https://www.linkedin.com/in/sayan-pyakurel-980aa6155/",
      facebook: "https://www.facebook.com/sayan.pyakurel",
      email: "mailto:sayan@shilakshya.com.np",
    },
    sortOrder: 1,
  },
  {
    id: "fallback-pratik",
    name: "Pratik Khanal",
    position: "Co-Founder",
    bio: "Pratik is a seasoned civil engineer specializing in Structural Engineering, bringing deep technical rigor and structural precision to Shilakshya. With extensive experience in civil engineering, he oversees structural analysis and technical operations to ensure maximum safety, stability, and integrity in every build. At Shilakshya, Pratik applies his analytical expertise and operational discipline to design and execute structural frameworks that adhere to the highest engineering standards across Nepal.",
    skills: ["Civil Engineering", "Chairman", "Team Leadership"],
    education: "B.Tech in Civil Engineering and an MBA",
    imageUrl: "/images/team/pratik-khanal.png",
    imageAlt: "Pratik Khanal, Co-Founder of Shilakshya",
    socialLinks: {
      linkedin: "https://www.linkedin.com/in/pratik-khanal-b2531b165/",
      facebook: "https://www.facebook.com/pratik.khanal.7",
      email: "mailto:pratik@shilakshya.com.np",
    },
    sortOrder: 2,
  },
  {
    id: "fallback-ashit",
    name: "Ashit Adhikari",
    position: "Co-Founder",
    bio: "Ashit is an engineer specializing in Construction Management and International Construction, bringing a rich blend of technical expertise and executive corporate leadership to Shilakshya. With extensive cross-border experience working across diverse markets in the Asia-Pacific region, he bridges international standards with local execution. At Shilakshya, Ashit leverages his dual background in large-scale corporate strategy and hands-on construction management to deliver premium, seamlessly executed residential, commercial, and interior spaces across Nepal.",
    skills: ["Construction Management", "International Construction", "Corporate Leadership"],
    education: null,
    imageUrl: "/images/team/ashit-adhikari.jpg",
    imageAlt: "Ashit Adhikari, Co-Founder of Shilakshya",
    socialLinks: {
      linkedin: "https://www.linkedin.com/in/ashit-adhikari-286503106/",
      facebook: "https://www.facebook.com/ashit.adhikari.2025",
      email: "mailto:ashit@shilakshya.com.np",
    },
    sortOrder: 3,
  },
];
