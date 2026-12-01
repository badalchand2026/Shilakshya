export const siteConfig = {
  name: "Shilakshya Griha Nirman Pvt. Ltd.",
  shortName: "Shilakshya",
  description:
    "Shilakshya Griha Nirman is a construction company in Baluwatar, Kathmandu, delivering residential, commercial and interior projects across Nepal.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  phone: "+977 9715171921",
  email: "info@shilakshya.com.np",
  address: "Kathmandu, Baluwatar",
  hours: "Sunday-Friday: 9 AM-6 PM",
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d960.3500754517096!2d85.33935922571763!3d27.732233487647253!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4192a5f7fd497d45%3A0xcd1ec4dc99493d46!2sShilakshya%20Griha%20Nirman!5e1!3m2!1sen!2snp!4v1747283777179!5m2!1sen!2snp",
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61557674321661",
    tiktok: "https://www.tiktok.com/@shilakshya_griha_nirman",
    instagram: "https://www.instagram.com/shilakshya_griha_nirman/",
    linkedin: "https://www.linkedin.com/company/shilakshya-griha-nirman/",
  },
} as const;

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Services", href: "/service" },
  { label: "Gallery", href: "/gallery" },
  { label: "Blogs", href: "/blogs" },
  { label: "Media", href: "/media" },
  { label: "Contact Us", href: "/contactUs" },
] as const;

export const footerLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Services", href: "/service" },
  { label: "Media", href: "/media" },
  { label: "Contact", href: "/contactUs" },
  { label: "EMI Calculator", href: "/emi-calculator" },
] as const;

/** Options for the quote / contact form (the backend stores these as free text). */
export const serviceOptions = [
  "Architectural Design",
  "Interior Design",
  "Construction Management",
  "Renovation",
  "Landscape Design",
  "Consultation",
] as const;

export const projectTypeOptions = ["Residential", "Commercial", "Interior Designing", "Municipal Drawings and Permit", "others"] as const;
