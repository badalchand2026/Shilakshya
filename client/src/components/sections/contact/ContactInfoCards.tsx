import { Mail, MapPin, Phone } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import { siteConfig } from "@/config/site";

const cards = [
  { icon: Phone, title: "Call Us", text: "Speak directly with our design consultants", value: siteConfig.phone, href: `tel:${siteConfig.phone.replace(/\s/g, "")}` },
  { icon: Mail, title: "Email Us", text: "Send us your project details anytime", value: siteConfig.email, href: `mailto:${siteConfig.email}` },
  { icon: MapPin, title: "Visit Us", text: "Visit our office and learn more about what we do", value: siteConfig.address, href: "https://maps.google.com/?q=Shilakshya+Griha+Nirman+Baluwatar" },
];

export default function ContactInfoCards() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {cards.map(({ icon: Icon, title, text, value, href }, index) => (
        <Reveal
          key={title}
          delay={index * 130}
          className="group rounded-xl bg-white p-6 text-center shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
        >
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy-900 text-white transition-all duration-300 group-hover:scale-110 group-hover:bg-gold-500 group-hover:text-navy-900">
            <Icon size={28} />
          </span>
          <h3 className="mt-4 text-lg font-semibold">{title}</h3>
          <p className="mt-2 text-navy-800">{text}</p>
          <a href={href} className="mt-5 block font-heading text-lg font-semibold text-navy-900 hover:text-gold-600" {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}>
            {value}
          </a>
        </Reveal>
      ))}
    </div>
  );
}
