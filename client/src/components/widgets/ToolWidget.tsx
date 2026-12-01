"use client";

import { useEffect, useRef } from "react";

type Mountable = { mount: (el: HTMLElement) => void };
type WidgetGlobal = "ShlEMI" | "ShlCOST";

declare global {
  interface Window {
    ShlEMI?: Mountable;
    ShlCOST?: Mountable;
  }
}

/**
 * Loads one of the company's standalone calculators from /public/widgets (its own stylesheet and script, exactly as on the
 * live site) and mounts it into this page. The script is only fetched once, however often the page is visited.
 */
export default function ToolWidget({ css, script, name, className }: { css: string; script: string; name: WidgetGlobal; className: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root) return;

    if (!document.querySelector(`link[data-widget="${css}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = css;
      link.dataset.widget = css;
      document.head.appendChild(link);
    }

    let cancelled = false;
    const mount = () => {
      if (cancelled || !host.current || !window[name]) return;
      host.current.innerHTML = "";
      window[name]!.mount(host.current);
    };

    let tag: HTMLScriptElement | null = null;
    if (window[name]) {
      mount();
    } else {
      tag = document.querySelector<HTMLScriptElement>(`script[data-widget="${script}"]`);
      if (!tag) {
        tag = document.createElement("script");
        tag.src = script;
        tag.async = true;
        tag.dataset.widget = script;
        document.body.appendChild(tag);
      }
      tag.addEventListener("load", mount);
    }

    window.scrollTo(0, 0);

    return () => {
      cancelled = true;
      tag?.removeEventListener("load", mount);
      root.innerHTML = "";
    };
  }, [css, script, name]);

  return (
    <div className={className}>
      <div ref={host} />
    </div>
  );
}
