"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { navLinks } from "@/config/site";
import { cn } from "@/lib/utils";
import Container from "@/components/ui/Container";
import UserMenu from "./UserMenu";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  // The shadow deepens once the page scrolls, so the menu reads as floating above the content.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={cn("relative bg-white transition-shadow duration-300", scrolled ? "shadow-lg" : "shadow-sm")}>
      <Container className="flex items-center justify-between py-0.5">
        <Link href="/" aria-label="Shilakshya home" className="shrink-0">
          <Image src="/images/logo.svg" alt="Shilakshya Griha Nirman" width={228} height={64} priority className="h-14 w-auto sm:h-20" />
        </Link>

        <nav className="hidden items-center gap-5 font-heading text-[17px] xl:gap-8 xl:text-[18px] lg:flex">
          {navLinks.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative font-semibold transition-colors hover:text-navy-600",
                  // gold underline that slides in from the left
                  "after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:origin-left after:bg-gold-500 after:transition-transform after:duration-300",
                  active ? "text-navy-600 after:scale-x-100" : "text-navy-900 after:scale-x-0 hover:after:scale-x-100",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:block">
          <UserMenu />
        </div>

        <button
          type="button"
          className="relative h-7 w-7 lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle main menu"
          aria-expanded={open}
        >
          <Menu size={28} className={cn("absolute inset-0 transition-all duration-300", open && "rotate-90 opacity-0")} />
          <X size={28} className={cn("absolute inset-0 transition-all duration-300", !open && "-rotate-90 opacity-0")} />
        </button>
      </Container>

      {/* Mobile menu: the panel slides open and the links follow one by one */}
      <div
        inert={!open}
        className={cn("grid transition-[grid-template-rows] duration-300 ease-out lg:hidden", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
      >
        <nav className="overflow-hidden">
          <div className="flex flex-col gap-4 border-t px-4 py-5 text-lg">
            {navLinks.map((l, i) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${80 + i * 40}ms` : "0ms" }}
                className={cn(
                  "font-semibold transition-all duration-300",
                  isActive(l.href) ? "text-navy-600" : "text-navy-900",
                  open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0",
                )}
              >
                {l.label}
              </Link>
            ))}
            <UserMenu mobile onNavigate={() => setOpen(false)} />
          </div>
        </nav>
      </div>
    </header>
  );
}
