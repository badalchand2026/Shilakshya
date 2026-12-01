// The wording of the public pages that an admin can change under "Page text". Each entry has the built-in default,
// which is what the site shows until an admin types something else. Used by the website and by the admin screen.

export type PageText = { key: string; page: string; label: string; default: string; multiline?: boolean };

export const pageTexts: PageText[] = [
  { key: "home.hero.title", page: "Home", label: "Hero heading", default: "Transform Your Living Space" },
  { key: "home.hero.subtitle", page: "Home", label: "Hero sub-heading", default: "Premium Construction & Interior Design Solutions" },
  {
    key: "home.hero.text",
    page: "Home",
    label: "Hero paragraph",
    multiline: true,
    default: "From concept to completion, we bring your dream home to life with expert craftsmanship and attention to every detail.",
  },
  { key: "home.hero.button", page: "Home", label: "Hero button", default: "Build Now" },
  { key: "home.plan.title", page: "Home", label: "“Three steps” heading", default: "Three steps before you break ground" },
  {
    key: "home.plan.intro",
    page: "Home",
    label: "“Three steps” introduction",
    multiline: true,
    default:
      "Two free calculators and a conversation — work out what the build will cost, what the loan will cost you every month, then have an engineer check both against your own plot.",
  },
  { key: "home.about.heading", page: "Home", label: "About section heading", default: "Building Dreams" },
  {
    key: "home.about.text",
    page: "Home",
    label: "About section paragraph",
    multiline: true,
    default:
      "We build Nepal's future by innovatively blending modern construction with our rich cultural heritage. Committed to integrity, safety, and sustainability, we offer comprehensive services to create inspiring spaces that honor Nepal's soul and stand the test of time.",
  },
  {
    key: "home.services.intro",
    page: "Home",
    label: "Services introduction",
    multiline: true,
    default: "From concept to completion, Shilakshya Griha Nirman Pvt. Ltd. offers comprehensive solutions for all your construction and design needs.",
  },
  {
    key: "home.projects.intro",
    page: "Home & Services",
    label: "Latest projects introduction",
    multiline: true,
    default:
      "Explore our portfolio of recent construction and design projects. Each project represents our commitment to quality, innovation, and client satisfaction.",
  },
  {
    key: "home.testimonials.intro",
    page: "Home",
    label: "Clients say introduction",
    multiline: true,
    default: "Don't just take our word for it. See what our valued clients have to say about their experience working with us..",
  },
  {
    key: "banner.quote.text",
    page: "Quote banner (Home & Services)",
    label: "Banner sentence",
    multiline: true,
    default: "Delivering quality construction with trusted materials, personalized service, and a dedicated local team.",
  },
  {
    key: "quote.intro",
    page: "Quote form (Home, Services & Contact)",
    label: "Form introduction",
    multiline: true,
    default:
      "Ready to start your project? Fill out the form below, and our team will get back to you within 24 hours with a custom quote tailored to your needs.",
  },
  { key: "about.intro.title", page: "About Us", label: "Opening heading", multiline: true, default: "An Engineering firm\nwith a great mission behind" },
  {
    key: "about.intro.text",
    page: "About Us",
    label: "Opening paragraph",
    multiline: true,
    default:
      "We are committed to building strong foundations with excellence and precision. Our experienced team ensures every project is delivered with quality craftsmanship, on time, and built to last.",
  },
  {
    key: "about.mission.text",
    page: "About Us",
    label: "Our Mission",
    multiline: true,
    default:
      "To deliver inspiring spaces that merge Nepal’s cultural soul with modern design through expert consulting, thoughtful planning, and quality construction that stands the test of time.",
  },
  {
    key: "about.vision.text",
    page: "About Us",
    label: "Our Vision",
    multiline: true,
    default:
      "To be the highest-value provider of construction services and technical expertise planning and delivering projects of all types and sizes with integrity, safety, and innovation. We strive to lead the industry forward while honoring and reflecting Nepal’s rich cultural identity in every structure we create.",
  },
  {
    key: "about.team.intro",
    page: "About Us",
    label: "Team introduction",
    multiline: true,
    default: "Our leadership team brings decades of combined experience in construction and design.",
  },
  {
    key: "footer.tagline",
    page: "Footer (every page)",
    label: "Footer sentence",
    multiline: true,
    default: "Building strong foundations with expert\ncraftsmanship and reliable construction solutions.",
  },
];

export const pageTextDefaults: Record<string, string> = Object.fromEntries(pageTexts.map((t) => [t.key, t.default]));

// The pages whose search-engine title and description can be set under "Site & SEO".
export type SeoPage = { key: string; label: string; path: string; title: string; description: string };

export const seoPages: SeoPage[] = [
  { key: "home", label: "Home", path: "/", title: "Construction Company in Nepal | Shilakshya Griha Nirman", description: "Shilakshya Griha Nirman is a construction company in Baluwatar, Kathmandu, delivering residential, commercial and interior projects across Nepal." },
  { key: "about-us", label: "About Us", path: "/about-us", title: "About Us", description: "Shilakshya Griha Nirman is an engineering firm in Kathmandu with a mission to merge Nepal's cultural soul with modern design. Meet our mission, values and leadership team." },
  { key: "service", label: "Services", path: "/service", title: "Services", description: "Consultation, architectural and engineering design, construction management, renovation, interior finishing and post-construction support from Shilakshya Griha Nirman in Kathmandu." },
  { key: "gallery", label: "Gallery", path: "/gallery", title: "Gallery", description: "Photos of houses, interiors and landscapes built and designed by Shilakshya Griha Nirman across Nepal." },
  { key: "blogs", label: "Blogs", path: "/blogs", title: "Blogs", description: "Guides on house construction, costs, permits, materials and interior design in Nepal from the engineers at Shilakshya Griha Nirman." },
  { key: "media", label: "Media", path: "/media", title: "Media Coverage", description: "News coverage of Shilakshya Griha Nirman in Nepali and English media." },
  { key: "contactUs", label: "Contact Us", path: "/contactUs", title: "Contact Us", description: "Get in touch with Shilakshya Griha Nirman for a free quote on construction, interior design and renovation in Kathmandu, Nepal." },
  { key: "emi-calculator", label: "EMI Calculator", path: "/emi-calculator", title: "Home Loan EMI Calculator", description: "Work out your monthly home-loan instalment, compare published rates from Nepali banks and see how much of every rupee goes to interest." },
  { key: "cost-calculator", label: "Cost Calculator", path: "/cost-calculator", title: "Construction Cost Calculator", description: "Estimate the cost of building your house in Nepal: plot size, floors and finish grade to a costed figure, room by room, per sq ft and per aana." },
  { key: "privacy-policy", label: "Privacy Policy", path: "/privacy-policy", title: "Privacy Policy", description: "How Shilakshya Griha Nirman collects, uses and protects the information you share through this website." },
];
