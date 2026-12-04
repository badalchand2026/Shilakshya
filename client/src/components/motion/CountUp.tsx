"use client";

import { useEffect, useRef } from "react";

/** "70+" -> prefix "", number 70, suffix "+".  Anything that is not a number (e.g. "N/A") is shown as is. */
const PARTS = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Counts a number up from 0 the first time it scrolls into view ("70+", "100%", "1,200+").
 * The final value is always what the server renders, so it is correct without JavaScript,
 * and numbers that are already on screen at load are left alone (no flash).
 */
export default function CountUp({ value, duration = 1600, className }: { value: string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.textContent = value; // keep in sync if the value changes later
    const match = PARTS.exec(value.trim());
    if (!match) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    const [, prefix, digits, suffix] = match;
    const decimals = digits.includes(".") ? digits.split(".")[1].length : 0;
    const target = parseFloat(digits.replace(/,/g, ""));
    const grouped = digits.includes(",");
    const format = (n: number) =>
      prefix +
      (grouped
        ? n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
        : n.toFixed(decimals)) +
      suffix;

    el.textContent = format(0); // off-screen here, so nobody sees the jump
    let frame = 0;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          el.textContent = progress < 1 ? format(target * easeOutCubic(progress)) : value;
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
  }, [value, duration]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
