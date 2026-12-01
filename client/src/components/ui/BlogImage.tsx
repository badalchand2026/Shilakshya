"use client";

import { useEffect, useRef, useState } from "react";
import { assetUrl } from "@/lib/api";

export const DEFAULT_BLOG_IMAGE = "/images/hero/og-image.webp";

/** Blog image that falls back to the default photo when missing or broken. */
export default function BlogImage({ src, alt, className }: { src?: string | null; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // The image may fail before React hydrates, so onError never fires: check once on mount too.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  const url = !src || failed ? DEFAULT_BLOG_IMAGE : assetUrl(src);
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} />;
}
