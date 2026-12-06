"use client";

import { useEffect, useRef } from "react";

/**
 * The contact strip scrolls away with the page, while the main menu stays pinned to the top of the screen.
 *
 * The wrapper is `sticky` with a negative `top` equal to the strip's height: the strip leaves the screen as the
 * page scrolls, and the menu stops exactly at the top edge. Nothing is hidden or moved with JavaScript, so there is
 * no layout jump; the script only measures the strip's height (which changes when it wraps on small screens).
 */
export default function StickyHeader({ topBar, children }: { topBar: React.ReactNode; children: React.ReactNode }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = wrapper.current;
    const strip = bar.current;
    if (!root || !strip) return;
    const measure = () => root.style.setProperty("--topbar-h", `${strip.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(strip);
    return () => observer.disconnect();
  }, []);

  return (
    // 3.4rem is the desktop strip height, used until the real height is measured
    <div ref={wrapper} className="sticky z-50" style={{ top: "calc(var(--topbar-h, 3.4rem) * -1)" }}>
      <div ref={bar}>{topBar}</div>
      {children}
    </div>
  );
}
