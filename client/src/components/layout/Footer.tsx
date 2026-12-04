import { getTexts } from "@/lib/site-content";
import Image from "next/image";
import Link from "next/link";
import { footerLinks } from "@/config/site";
import Reveal from "@/components/motion/Reveal";
import SocialIcons from "@/components/ui/SocialIcons";

export default async function Footer() {
  const t = await getTexts();
  return (
    <footer className="bg-navy-900 px-6 py-10 text-white">
      <Reveal className="mx-auto grid max-w-7xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col items-center lg:items-start">
          <Image src="/images/logo-white.svg" alt="Shilakshya Griha Nirman" width={150} height={112} className="h-28 w-auto object-contain" />
        </div>

        <div className="text-center sm:text-left">
          <p className="whitespace-pre-line text-xl md:-ml-32 md:mt-8">{t("footer.tagline")}</p>
        </div>

        <div className="text-center sm:text-left">
          <h3 className="mb-3 text-xl font-semibold">Quick Links</h3>
          <ul className="space-y-2">
            {footerLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block transition duration-300 hover:translate-x-1 hover:text-gold-500">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="text-center sm:text-left">
          <h3 className="mb-3 text-xl font-semibold">Follow Us</h3>
          <SocialIcons className="justify-center sm:justify-start" />
        </div>
      </Reveal>

      <div className="mt-10 border-t border-gray-700 pt-4 text-center text-sm">© {new Date().getFullYear()} Shilakshya. All rights reserved.</div>
    </footer>
  );
}
