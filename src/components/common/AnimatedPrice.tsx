"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** A rupee amount that rolls to its new value when it changes, so price
 *  updates (pack size, quantity) are noticed. Instant under reduced motion. */
export default function AnimatedPrice({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = shown.current;
    if (reduce || from === value) {
      shown.current = value;
      el.textContent = inr.format(value);
      return;
    }
    const controls = animate(from, value, {
      duration: 0.35,
      ease: [0.25, 1, 0.5, 1],
      onUpdate: (v) => {
        shown.current = v;
        el.textContent = inr.format(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [value, reduce]);

  return (
    <span ref={ref} className={`tabular ${className ?? ""}`}>
      {inr.format(value)}
    </span>
  );
}
