import type { Testimonial } from "@/types/testimonial";

// Shown on the site until the admin has published at least 2 testimonials (the same two reviews as the live site).
export const fallbackTestimonials: Testimonial[] = [
  {
    id: "fallback-shift-pixel",
    name: "Shift Pixel",
    role: "Digital Marketing Agency",
    imageUrl: "",
    imageAlt: null,
    logoImageUrl: "/images/clients/shiftpixel-logo.png",
    logoImageAlt: "Shift Pixel logo",
    content:
      "We worked with Shilakshya on the interior design of our small cafe, and they really understood what we wanted. The space feels cozy and inviting, and our customers often comment on how nice it looks. The team easy to work with and helped guide us through decisions without pushing for anything unnecessary. Overall, a fun and great experience.",
    rating: 5,
    sortOrder: 1,
  },
  {
    id: "fallback-cafe-central",
    name: "Cafe Central",
    role: "Restaurant Chain",
    imageUrl: "",
    imageAlt: null,
    logoImageUrl: "/images/clients/cafe-central-logo.png",
    logoImageAlt: "Cafe Central logo",
    content:
      "We hired Shilakshya to design our new commercial building, and the process was smooth throughout. They took the time to understand our functional needs and came up with a design that's both practical, works perfectly with the complicated sloping plot, and looks great. Communication was clear, and they were responsive whenever we had questions or changes to be made. We're happy with the outcome and would work with them again.",
    rating: 5,
    sortOrder: 2,
  },
];
