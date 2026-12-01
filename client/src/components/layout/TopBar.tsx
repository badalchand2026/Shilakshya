import { Clock, Mail, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import Container from "@/components/ui/Container";

export default function TopBar() {
  const item = "flex items-center gap-2 transition-colors hover:text-gold-500";
  return (
    <div className="bg-navy-900 text-white">
      <Container className="flex flex-wrap items-center justify-center gap-x-8 gap-y-1 py-[9px] text-[15px] sm:gap-x-14 sm:text-[17px] lg:gap-x-32">
        <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className={item}>
          <Phone size={18} fill="currentColor" /> {siteConfig.phone.replace("+977 ", "")}
        </a>
        <span className="flex items-center gap-2">
          <Clock size={18} /> {siteConfig.hours}
        </span>
        <a href={`mailto:${siteConfig.email}`} className={item}>
          <Mail size={18} /> {siteConfig.email}
        </a>
      </Container>
    </div>
  );
}
