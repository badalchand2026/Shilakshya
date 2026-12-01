"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { navLinks } from "@/config/site";
import { cn } from "@/lib/utils";
import Container from "@/components/ui/Container";
import UserMenu from "./UserMenu";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  return (
    <header className="relative bg-white shadow-sm">
      <Container className="flex items-center justify-between py-0.5">
        <Link href="/" aria-label="Shilakshya home" className="shrink-0">
          <Image src="/images/logo.svg" alt="Shilakshya Griha Nirman" width={228} height={64} priority className="h-14 w-auto sm:h-20" />
        </Link>

        <nav className="hidden items-center gap-5 font-heading text-[17px] xl:gap-8 xl:text-[18px] lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn("font-semibold transition-colors hover:text-navy-600", isActive(l.href) ? "text-navy-600" : "text-navy-900")}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:block">
          <UserMenu />
        </div>

        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle main menu" aria-expanded={open}>
          {open ? <X size={28} /> : <Menu size={28} />}
        </button>
      </Container>

      {open && (
        <nav className="flex flex-col gap-4 border-t px-4 py-5 text-lg lg:hidden">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={cn("font-semibold", isActive(l.href) ? "text-navy-600" : "text-navy-900")}
            >
              {l.label}
            </Link>
          ))}
          <UserMenu mobile onNavigate={() => setOpen(false)} />
        </nav>
      )}
    </header>
  );
}
