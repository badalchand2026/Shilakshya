"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const TOP_ZONE = 80; // always visible this close to the top of the page
const DELTA = 6; // ignore tiny scroll movements so the header does not flicker

/**
 * Keeps the contact strip and the menu at the top of the screen, but slides them out of view while the visitor
 * scrolls down and brings them back the moment they scroll up.
 */
export default function StickyHeader({ children }: { children: React.ReactNode }) {
  const [hidden, setHidden] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const lastY = useRef(0);
  const frame = useRef(0);
  const pathname = usePathname();

  // a new page always starts with the header visible
  useEffect(() => {
    lastY.current = window.scrollY;
    setHidden(false);
  }, [pathname]);

  useEffect(() => {
    lastY.current = window.scrollY;

    const update = () => {
      frame.current = 0;
      const y = Math.max(0, window.scrollY);
      const diff = y - lastY.current;

      if (y < TOP_ZONE) {
        setHidden(false);
      } else if (Math.abs(diff) >= DELTA) {
        // keep the header while the phone menu is open, so it never disappears with its menu showing
        const menuOpen = ref.current?.querySelector('[aria-expanded="true"]');
        setHidden(diff > 0 && !menuOpen);
      } else {
        return; // too small a move: keep the reference point where it was
      }
      lastY.current = y;
    };

    const onScroll = () => {
      if (!frame.current) frame.current = requestAnimationFrame(update);
    };
    // tabbing into the menu with the keyboard must reveal it
    const onFocusIn = () => setHidden(false);

    window.addEventListener("scroll", onScroll, { passive: true });
    const el = ref.current;
    el?.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("scroll", onScroll);
      el?.removeEventListener("focusin", onFocusIn);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "sticky top-0 z-50 transition-transform duration-300 ease-out motion-reduce:transition-none",
        // while hidden the menu’s shadow goes too, so no grey line is left at the top edge
        hidden ? "-translate-y-full [&_header]:shadow-none" : "translate-y-0",
      )}
    >
      {children}
    </div>
  );
}
