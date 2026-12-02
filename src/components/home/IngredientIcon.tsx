"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import type { IngredientId } from "@/lib/productIngredients";

/* Botanical line drawings, 48×48, stroked with currentColor via .line-art.
   Repeated parts (kernels, grains, petals) are generated so their spacing
   stays even. */

// Inside a drawing svg these pick up its hidden/shown state; elsewhere they
// are plain, fully drawn strokes.
const INK = {
  hidden: { pathLength: 0, opacity: 0 },
  shown: (still: boolean) => ({
    pathLength: 1,
    opacity: 1,
    transition: still ? { duration: 0 } : { pathLength: { duration: 1.2, ease: "easeOut" as const }, opacity: { duration: 0.01 } },
  }),
};
function P({ d }: { d: string }) {
  return <motion.path className="line-art" d={d} variants={INK} custom={!!useReducedMotion()} />;
}
function C({ x, y, r }: { x: number; y: number; r: number }) {
  return <motion.circle className="line-art" cx={x} cy={y} r={r} variants={INK} custom={!!useReducedMotion()} />;
}

function Ragi() {
  // Finger-millet head: five curled spikes, each beaded with grain.
  const fingers = [
    "M24 24c-3-5-8-8-14-8",
    "M24 23c-2-6-5-10-9-13",
    "M24 22c0-6 0-11 0-16",
    "M24 23c2-6 5-10 9-13",
    "M24 24c3-5 8-8 14-8",
  ];
  return (
    <>
      <P d="M24 44V24M24 36c-4-1-8-4-10-8" />
      {fingers.map((d) => <P key={d} d={d} />)}
      {[[14, 17], [17, 13], [24, 11], [31, 13], [34, 17]].map(([x, y]) => <C key={`${x}${y}`} x={x} y={y} r={1.3} />)}
    </>
  );
}

function Barley() {
  const ys = [14, 20, 26, 32];
  return (
    <>
      <P d="M24 44V9" />
      {ys.map((y) => (
        <g key={y}>
          <P d={`M24 ${y}c-4 0-7-3-7-6 3 0 6 2 7 6Z`} />
          <P d={`M24 ${y}c4 0 7-3 7-6-3 0-6 2-7 6Z`} />
          <P d={`M17 ${y - 6}l-4-6M31 ${y - 6}l4-6`} />
        </g>
      ))}
    </>
  );
}

function Kodo() {
  // A small mound of round grain.
  const rows = [
    { y: 39, n: 6 }, { y: 34.5, n: 5 }, { y: 30, n: 4 }, { y: 25.5, n: 3 }, { y: 21, n: 2 },
  ];
  return (
    <>
      <P d="M7 43h34" />
      {rows.flatMap(({ y, n }) =>
        Array.from({ length: n }, (_, i) => {
          const x = 24 - ((n - 1) * 5) / 2 + i * 5;
          return <C key={`${y}-${i}`} x={x} y={y} r={2.2} />;
        })
      )}
    </>
  );
}

function Jowar() {
  const dots = [[21, 12], [27, 12], [19, 17], [24, 16], [29, 17], [20, 22], [25, 21], [29, 23]];
  return (
    <>
      <P d="M24 44V27M24 37c5-2 9-6 11-11" />
      <P d="M24 27c-6-1-8-8-6-14 1-4 4-6 6-6s5 2 6 6c2 6 0 13-6 14Z" />
      {dots.map(([x, y]) => <C key={`${x}${y}`} x={x} y={y} r={1.1} />)}
    </>
  );
}

function Almonds() {
  return (
    <>
      <g transform="rotate(-14 18 26)">
        <P d="M18 40c-6-5-7-17 0-27 7 10 6 22 0 27Z" />
        <P d="M18 16c-2 6-2 15 0 21" />
      </g>
      <g transform="rotate(16 31 26)">
        <P d="M31 40c-6-5-7-17 0-27 7 10 6 22 0 27Z" />
        <P d="M31 16c2 6 2 15 0 21" />
      </g>
    </>
  );
}

function Amla() {
  return (
    <>
      <C x={24} y={29} r={12} />
      <P d="M24 17c-5 6-5 18 0 24M24 17c5 6 5 18 0 24M16 21c-2 5-2 11 0 16M32 21c2 5 2 11 0 16" />
      <P d="M24 17v-5M24 12c3-4 8-5 11-4-2 4-7 5-11 4Z" />
    </>
  );
}

function Jamun() {
  return (
    <>
      <P d="M21 9c7 0 10 10 10 16s-4 14-10 14-10-8-10-14 3-16 10-16Z" />
      <P d="M21 11c-2 8-2 18 0 26" />
      <P d="M35 34c3 0 5 2 5 5s-2 5-5 5-5-2-5-5" />
    </>
  );
}

function Gudmar() {
  const leaf = (y: number) => (
    <g key={y}>
      <P d={`M24 ${y}c-6 0-11-3-12-8 6-1 11 2 12 8Z`} />
      <P d={`M24 ${y - 1}c6 0 11-3 12-8-6-1-11 2-12 8Z`} />
      <P d={`M24 ${y}l-7-5M24 ${y - 1}l7-5`} />
    </g>
  );
  return (
    <>
      <P d="M24 44c-1-11 0-22 2-35" />
      {[36, 24].map(leaf)}
      <P d="M26 9c2-2 5-2 7 0" />
    </>
  );
}

function Flax() {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return { x: 31 + Math.cos(a) * 5, y: 15 + Math.sin(a) * 5 };
  });
  return (
    <>
      {petals.map((p, i) => <C key={i} x={+p.x.toFixed(2)} y={+p.y.toFixed(2)} r={3.6} />)}
      <C x={31} y={15} r={1.4} />
      <P d="M31 21c0 6-2 10-5 13" />
      <P d="M12 41c-3-3-3-8 1-11 3 3 3 8-1 11Z" />
      <P d="M20 44c-1-4 1-8 5-9 1 4-1 8-5 9Z" />
      <P d="M9 31c0-4 3-7 7-7 0 4-3 7-7 7Z" />
    </>
  );
}

function Turmeric() {
  return (
    <>
      <P d="M7 31c0-4 4-6 8-5 1-4 6-6 9-3 2-3 7-3 8 1 4 0 8 3 7 7-1 4-6 5-9 3-3 3-9 3-12 0-4 2-11 1-11-3Z" />
      <P d="M16 26c-1-4 0-8 3-10M31 24c1-4 4-7 8-7" />
      <P d="M14 28v5M21 27v7M28 27v6M35 29v4" />
    </>
  );
}

const DRAWINGS: Record<IngredientId, () => React.JSX.Element> = {
  ragi: Ragi, barley: Barley, kodo: Kodo, jowar: Jowar, almonds: Almonds,
  amla: Amla, jamun: Jamun, gudmar: Gudmar, flax: Flax, turmeric: Turmeric,
};

/** `draw` makes the icon draw itself the first time it scrolls into view. */
export default function IngredientIcon({ id, size = 64, draw = false }: { id: IngredientId; size?: number; draw?: boolean }) {
  const Drawing = DRAWINGS[id];
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
      className={draw ? "line-art-draw" : undefined}
      style={draw ? ({ "--ink-w": +((1.4 * 48) / size).toFixed(2) } as React.CSSProperties) : undefined}
      {...(draw && { initial: "hidden", whileInView: "shown", viewport: { once: true, amount: 0.5 } })}
    >
      <Drawing />
    </motion.svg>
  );
}
