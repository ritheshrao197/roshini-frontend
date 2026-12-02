"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Scroll choreography for a section, declared in markup:
 *  - [data-reveal-group]: its [data-reveal] descendants rise in, 0.12s apart,
 *    the first time the group reaches 80% of the viewport.
 *  - [data-count]: counts up from 0 to the number in its text ("1,200+",
 *    "4.8/5"), keeping any prefix/suffix and the original decimal places.
 *
 * Only transform and opacity are animated. Everything is created inside a
 * no-preference matchMedia, so with reduced motion nothing is hidden or
 * moved and the content simply renders as written.
 */
export default function ScrollChoreography({
  children,
  className,
  style,
  as: Tag = "div",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  as?: "div" | "section";
  id?: string;
}) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const root = scope.current;
        if (!root) return;
        const restores: Array<() => void> = [];
        root.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((group) => {
          const items = group.querySelectorAll("[data-reveal]");
          if (!items.length) return;
          gsap.from(items, {
            y: 28,
            autoAlpha: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.12,
            scrollTrigger: { trigger: group, start: "top 80%", once: true },
          });
        });

        root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
          const text = el.textContent ?? "";
          const m = text.match(/^(\D*)([\d,]*\.?\d+)(.*)$/);
          if (!m) return;
          const [, prefix, numStr, suffix] = m;
          const target = parseFloat(numStr.replace(/,/g, ""));
          const decimals = (numStr.split(".")[1] ?? "").length;
          const grouped = numStr.includes(",");
          const fmt = (v: number) =>
            grouped
              ? v.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
              : v.toFixed(decimals);
          const counter = { v: 0 };
          el.textContent = prefix + fmt(0) + suffix;
          gsap.to(counter, {
            v: target,
            duration: 1.6,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
            onUpdate: () => { el.textContent = prefix + fmt(counter.v) + suffix; },
            onComplete: () => { el.textContent = text; },
          });
          restores.push(() => { el.textContent = text; });
        });

        // Put authored numbers back if the context is reverted mid-count
        // (unmount, or the user switches reduced motion on).
        return () => restores.forEach((r) => r());
      });
    },
    { scope }
  );

  return (
    <Tag ref={scope as React.RefObject<HTMLDivElement>} className={className} style={style} id={id}>
      {children}
    </Tag>
  );
}
