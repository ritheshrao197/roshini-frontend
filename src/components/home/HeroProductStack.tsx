"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";

export interface StackItem {
  id: string;
  image: string;
  name?: string;
  price?: number | null;
  /** e.g. "From" when price is the smallest pack's. */
  pricePrefix?: string;
  href?: string;
}

/** A hero product shot plus up to two companions fanned out behind it.
 *  The companions are decorative (aria-hidden); only the front card links.
 *
 *  Depth: on a fine pointer, each layer follows the cursor by a different
 *  amount (front most, back least) through a spring, so the group reads as
 *  three objects at different distances. Idle, the whole group drifts a few
 *  pixels on a slow CSS loop. Both are transform-only and both are off under
 *  prefers-reduced-motion (MotionConfig + the .hero-float media query). */
export default function HeroProductStack({
  front,
  companions,
  onFrontClick,
}: {
  front: StackItem;
  companions: StackItem[];
  onFrontClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 120, damping: 18, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 120, damping: 18, mass: 0.6 });
  // Pointer offsets stay at 0 unless tracking is enabled below, so these are
  // inert on touch devices and under reduced motion.
  const fx = useTransform(sx, (v) => v * 30);
  const fy = useTransform(sy, (v) => v * 30);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    // Track the pointer across the whole slide, not just the stack, so the
    // layers respond while the visitor is reading the headline.
    const host = ref.current?.closest(".swiper-slide") ?? window;
    const onMove = (e: Event) => {
      const { clientX, clientY } = e as PointerEvent;
      px.set(clientX / window.innerWidth - 0.5);
      py.set(clientY / window.innerHeight - 0.5);
    };
    const onLeave = () => { px.set(0); py.set(0); };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [px, py]);

  const [back1, back2] = companions;

  return (
    <div ref={ref} className="hero-float relative w-[22rem] xl:w-[26rem] aspect-[4/5]" aria-label={front.name}>
      {back2 && <Layer item={back2} depth={10} sx={sx} sy={sy} className="left-[-18%] top-[4%] w-[62%] -rotate-[7deg]" />}
      {back1 && <Layer item={back1} depth={18} sx={sx} sy={sy} className="right-[-16%] top-[14%] w-[60%] rotate-[6deg]" />}

      <motion.div
        style={{ x: fx, y: fy }}
        className="absolute inset-x-[12%] bottom-0 top-[18%] flex flex-col overflow-hidden rounded-[1.75rem] shadow-2xl"
      >
        <div className="relative flex-1" style={{ background: "var(--flour)" }}>
          <Image src={front.image} alt="" aria-hidden="true" fill sizes="20rem" loading="eager" className="object-cover" />
        </div>
        {front.name && (
          <div className="px-5 py-4" style={{ background: "var(--flour)" }}>
            <p className="font-serif text-lg leading-snug" style={{ color: "var(--ragi)" }}>{front.name}</p>
            <div className="mt-2 flex items-baseline justify-between gap-3">
              {front.price != null && (
                <span className="tabular text-base font-semibold" style={{ color: "var(--turmeric-ink)" }}>{front.pricePrefix ? `${front.pricePrefix} ` : ""}₹{front.price}</span>
              )}
              {front.href && (
                <Link
                  href={front.href}
                  onClick={onFrontClick}
                  className="hit-44 text-sm font-semibold link-underline"
                  style={{ color: "var(--ragi)" }}
                >
                  View product
                </Link>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function Layer({
  item,
  depth,
  sx,
  sy,
  className,
}: {
  item: StackItem;
  depth: number;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  className: string;
}) {
  const x = useTransform(sx, (v) => v * depth);
  const y = useTransform(sy, (v) => v * depth);
  return (
    <motion.div
      style={{ x, y, outline: "6px solid var(--flour)" }}
      className={`absolute aspect-square overflow-hidden rounded-[1.5rem] shadow-xl ${className}`}
      aria-hidden="true"
    >
      <Image src={item.image} alt="" fill sizes="16rem" className="object-cover" />
    </motion.div>
  );
}
