"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from "react";

export type RevealDirection = "up" | "down" | "left" | "right" | "zoom" | "fade";

type Props = Omit<HTMLAttributes<HTMLElement>, "children" | "className" | "style"> & {
  children: ReactNode;
  /** Element to render, e.g. "li" inside a list. Defaults to "div". */
  as?: ElementType;
  direction?: RevealDirection;
  /** Wait before the animation starts (ms). Use index * 100 to stagger a row of cards. */
  delay?: number;
  /** Length of the animation (ms). */
  duration?: number;
  className?: string;
  style?: CSSProperties;
};

// One shared observer for the whole page keeps this cheap even with dozens of cards.
let observer: IntersectionObserver | null = null;

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        // Also reveal anything already scrolled past (anchor links, restored scroll position).
        const passed = entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0);
        if (!entry.isIntersecting && !passed) continue;

        observer?.unobserve(el);
        // When the fade finishes, hand the element's transitions back to its own classes (hover effects etc.).
        const finish = (e: TransitionEvent) => {
          if (e.target !== el || e.propertyName !== "opacity") return;
          el.removeEventListener("transitionend", finish);
          el.setAttribute("data-reveal-done", "");
        };
        el.addEventListener("transitionend", finish);
        el.setAttribute("data-revealed", "");
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0 },
  );
  return observer;
}

/**
 * Fades and slides its content in once, the first time it scrolls into view.
 * The server renders it hidden; with no JavaScript or with "reduce motion" on, it is simply visible.
 */
export default function Reveal({ children, as, direction = "up", delay = 0, duration = 700, className, style, ...rest }: Props) {
  const Tag: ElementType = as ?? "div";
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = getObserver();
    io.observe(el);
    return () => io.unobserve(el);
  }, []);

  return (
    <Tag
      {...rest}
      ref={ref}
      data-reveal={direction}
      className={className}
      style={{ "--reveal-delay": `${delay}ms`, "--reveal-duration": `${duration}ms`, ...style } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
