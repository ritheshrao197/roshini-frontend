"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";

/* Large botanical specimens on a 200×240 plate that draw themselves the first
   time they scroll into view. Stem lines go first, then leaves, then grain.
   Ink colours come from the .botanical-art custom properties in globals.css,
   so the same drawing works on parchment and on the dark ragi panels. */

type Ink = "leaf" | "clay" | "cocoa" | "gold";
type Pt = [number, number];

const r1 = (n: number) => Math.round(n * 10) / 10;

/** One inked stroke. `at` is its delay in seconds within the drawing. */
function Stroke({ d, ink = "cocoa", at = 0, w = 1.6 }: { d: string; ink?: Ink; at?: number; w?: number }) {
  const still = useReducedMotion();
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={`var(--ink-${ink})`}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      variants={{
        // opacity hides the dot a round cap leaves at pathLength 0.
        hidden: { pathLength: 0, opacity: 0 },
        shown: {
          pathLength: 1,
          opacity: 1,
          transition: still
            ? { duration: 0 }
            : { pathLength: { duration: 1.2, ease: "easeOut", delay: at }, opacity: { duration: 0.01, delay: at } },
        },
      }}
    />
  );
}

const quad = (a: Pt, b: Pt, c: Pt, t: number): Pt => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1],
];

const bead = (x: number, y: number, r: number) =>
  `M${r1(x - r)} ${r1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

/** A pointed leaf from a to b, `bulge` wide, with a midrib. */
function leaf(a: Pt, b: Pt, bulge: number) {
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [(-(b[1] - a[1]) / len) * bulge, ((b[0] - a[0]) / len) * bulge];
  return `M${a}Q${r1(mx + nx)} ${r1(my + ny)} ${b}Q${r1(mx - nx)} ${r1(my - ny)} ${a}`;
}

/* Finger millet: a fist of curling spikes, each beaded with grain. */
function RagiStalk() {
  const hub: Pt = [100, 112];
  const spikes: { c: Pt; e: Pt }[] = [
    { c: [26, 112], e: [34, 58] },
    { c: [48, 66], e: [72, 22] },
    { c: [86, 58], e: [104, 8] },
    { c: [136, 62], e: [134, 20] },
    { c: [172, 88], e: [160, 46] },
    { c: [178, 128], e: [180, 84] },
  ];
  return (
    <>
      <Stroke d="M96 236C98 200 103 160 100 112" ink="leaf" w={2} />
      <Stroke d="M98 196C70 180 44 178 22 198C46 190 72 194 97 208" ink="leaf" at={0.25} />
      <Stroke d="M101 168C122 146 150 138 180 148C150 148 124 160 101 182" ink="leaf" at={0.35} />
      <Stroke d="M97 202C74 187 48 184 26 197M101 175C124 154 150 144 175 148" ink="leaf" at={0.6} w={0.9} />
      {spikes.map(({ c, e }, i) => {
        const kernels: string[] = [];
        for (let k = 4; k <= 20; k++) {
          const t = k / 20;
          const [x, y] = quad(hub, c, e, t);
          const [x2, y2] = quad(hub, c, e, t - 0.02);
          const l = Math.hypot(x - x2, y - y2) || 1;
          const [tx, ty] = [(x - x2) / l, (y - y2) / l];
          const size = 9.5 - t * 3;
          // each kernel leans out from the spike and up toward its tip
          for (const side of [1, -1])
            kernels.push(leaf([r1(x), r1(y)], [r1(x + (tx * 0.72 - ty * side * 0.7) * size), r1(y + (ty * 0.72 + tx * side * 0.7) * size)], size * 0.42));
        }
        return (
          <React.Fragment key={i}>
            <Stroke d={`M${hub}Q${c} ${e}`} ink="cocoa" at={0.3 + i * 0.07} w={1.2} />
            <Stroke d={kernels.join("")} ink="clay" at={0.7 + i * 0.09} w={1.1} />
          </React.Fragment>
        );
      })}
    </>
  );
}

/* Ragi sprouting, left to right: cracked grain, first root, green shoot. */
function SproutedSeeds() {
  return (
    <>
      <Stroke d="M10 152C44 146 70 156 102 151S160 148 190 153" ink="gold" w={1.2} />
      <Stroke d="M22 138c0-11 8-18 17-18s17 7 17 18-8 17-17 17-17-6-17-17" ink="clay" at={0.1} />
      <Stroke d="M39 120c-3 6-2 11 2 15M30 128c2 3 2 6 1 9" ink="cocoa" at={0.4} w={1} />
      <Stroke d="M84 138c0-11 8-18 17-18s17 7 17 18-8 17-17 17-17-6-17-17" ink="clay" at={0.25} />
      <Stroke d="M102 155c2 14-5 22-2 38 1 7 4 11 3 18" ink="cocoa" at={0.5} />
      <Stroke d="M100 172c-6 3-9 7-11 12M100 182c6 3 9 6 12 11M101 196c-5 2-7 5-9 9" ink="cocoa" at={0.8} w={0.9} />
      <Stroke d="M101 120c-1-9 3-15 9-19" ink="leaf" at={0.6} />
      <Stroke d="M144 138c0-11 8-18 17-18s17 7 17 18-8 17-17 17-17-6-17-17" ink="clay" at={0.4} />
      <Stroke d="M161 155c-3 18 4 30 0 48-2 9-1 15 1 23" ink="cocoa" at={0.65} />
      <Stroke d="M160 170c-8 3-13 9-16 17M161 180c8 3 13 8 17 16M161 197c-6 3-10 8-12 15M161 206c6 3 9 7 11 13" ink="cocoa" at={0.95} w={0.9} />
      <Stroke d="M161 120c2-26-3-44-1-66" ink="leaf" at={0.7} w={2} />
      <Stroke d={leaf([160, 76], [122, 28], 16)} ink="leaf" at={0.95} />
      <Stroke d={leaf([160, 62], [186, 12], 14)} ink="leaf" at={1.05} />
      <Stroke d="M160 76L130 38M160 62L181 22" ink="leaf" at={1.25} w={0.9} />
    </>
  );
}

/* Amla: feathery paired leaflets along an arching twig, fruit beneath. */
function AmlaSprig() {
  const a: Pt = [14, 78], c: Pt = [96, 20], e: Pt = [188, 66];
  const leaflets: string[] = [];
  for (let k = 1; k <= 15; k++) {
    const t = k / 16;
    const [x, y] = quad(a, c, e, t);
    const len = 25 - Math.abs(t - 0.45) * 18;
    const p: Pt = [r1(x), r1(y)];
    leaflets.push(leaf(p, [r1(x + 7), r1(y - len)], 5), leaf(p, [r1(x + 9), r1(y + len)], 5));
  }
  const twigY = (x: number) => r1(quad(a, c, e, (x - a[0]) / (e[0] - a[0]))[1]);
  const fruit = (x: number, y: number, r: number, at: number) => (
    <React.Fragment key={x}>
      <Stroke d={`M${x} ${twigY(x)}Q${x + 5} ${r1((twigY(x) + y - r) / 2)} ${x} ${y - r}`} ink="cocoa" at={at - 0.2} w={1.2} />
      <Stroke d={bead(x, y, r)} ink="gold" at={at} w={1.8} />
      <Stroke
        d={[0.28, 0.72].map((k) => `M${x} ${y - r}Q${r1(x - r * 2 * k)} ${y} ${x} ${y + r}M${x} ${y - r}Q${r1(x + r * 2 * k)} ${y} ${x} ${y + r}`).join("")}
        ink="gold" at={at + 0.3} w={0.9}
      />
    </React.Fragment>
  );
  return (
    <>
      <Stroke d={`M${a}Q${c} ${e}`} ink="cocoa" w={2} />
      <Stroke d={leaflets.join("")} ink="leaf" at={0.3} w={1.2} />
      {fruit(62, 140, 25, 0.7)}
      {fruit(118, 162, 30, 0.85)}
      {fruit(162, 126, 19, 1)}
    </>
  );
}

/* Cocoa: a ridged pod hanging from its twig, with three loose beans. */
function CocoaPod() {
  const bean = (x: number, y: number, rot: number) => {
    const a = (rot * Math.PI) / 180;
    const p = (dx: number, dy: number) => `${r1(x + dx * Math.cos(a) - dy * Math.sin(a))} ${r1(y + dx * Math.sin(a) + dy * Math.cos(a))}`;
    return `M${p(-19, 0)}C${p(-18, -15)} ${p(16, -15)} ${p(19, 0)}C${p(16, 14)} ${p(-18, 14)} ${p(-19, 0)}M${p(-13, 1)}C${p(-6, -5)} ${p(5, 5)} ${p(13, -1)}`;
  };
  return (
    <>
      <Stroke d="M24 18C62 8 120 12 176 26M92 14c2 10-2 18-4 28" ink="cocoa" w={2} />
      <Stroke d={leaf([120, 15], [184, 98], 26)} ink="leaf" at={0.25} />
      <Stroke d="M120 15L180 92M134 33l20 0M134 33l0 18M148 51l22 3M148 51l0 19M162 69l17 4M162 69l1 16" ink="leaf" at={0.55} w={0.9} />
      <Stroke d="M88 42C122 52 134 92 124 128C118 152 104 172 90 184C72 172 54 148 49 122C44 88 56 52 88 42Z" ink="clay" at={0.3} w={2} />
      <Stroke d="M88 42C70 72 68 138 90 184M88 42C100 76 108 138 90 184M88 42C54 76 56 134 90 184M88 42C118 78 118 136 90 184" ink="clay" at={0.6} w={1} />
      <Stroke d={bean(44, 212, -14)} ink="cocoa" at={0.9} />
      <Stroke d={bean(96, 218, 10)} ink="cocoa" at={1} />
      <Stroke d={bean(146, 204, -24)} ink="cocoa" at={1.1} />
    </>
  );
}

/* Turmeric: ringed rhizome with fingers, and the broad leaf above it. */
function TurmericRoot() {
  return (
    <>
      <Stroke d="M100 152C98 128 102 108 99 88" ink="leaf" w={2} />
      <Stroke d={leaf([99, 112], [52, 12], 30)} ink="leaf" at={0.2} />
      <Stroke d={leaf([100, 104], [150, 20], 26)} ink="leaf" at={0.3} />
      <Stroke d="M99 112L56 20M90 92l-17-6M84 79l-19-8M77 65l-18-8M71 52l-14-7M90 92l-1-19M84 79l0-20M77 65l0-19M100 104L146 27M110 87l18-2M118 74l20-3M126 60l17-3M110 87l-2-17M118 74l-1-19M126 60l0-17" ink="leaf" at={0.55} w={0.9} />
      <Stroke d="M74 166C76 152 90 148 102 152C116 148 130 154 132 168C146 162 168 160 178 172C186 184 172 194 158 190C150 190 142 192 136 196C142 208 140 226 128 230C116 230 112 216 112 204C100 208 90 206 82 200C70 210 48 220 34 212C22 202 32 188 46 188C58 186 68 180 74 166Z" ink="gold" at={0.4} w={2} />
      <Stroke d="M84 160c-4 12-3 26 3 38M98 154c-5 16-4 34 2 50M114 152c5 14 5 34 0 50M128 162c5 10 6 22 2 32M60 187c2 7 4 13 8 19M46 190c0 7 2 13 6 19M150 164c-3 8-2 17 2 25M165 163c-2 8-1 17 2 26M114 212c8 2 16 1 24-2" ink="clay" at={0.8} w={1} />
      <Stroke d="M36 212c-6 4-10 8-12 14M62 210c-2 6-2 11 0 17M98 206c-2 8-6 14-10 20M166 190c4 6 6 11 6 18" ink="cocoa" at={1.05} w={0.9} />
    </>
  );
}

const SPECIMENS = { ragi: RagiStalk, sprout: SproutedSeeds, amla: AmlaSprig, cocoa: CocoaPod, turmeric: TurmericRoot };
export type Specimen = keyof typeof SPECIMENS;

/** Decorative; size it with className. `tone="dark"` is for the ragi panels. */
export default function BotanicalArt({ name, tone = "light", className = "" }: { name: Specimen; tone?: "light" | "dark"; className?: string }) {
  const Drawing = SPECIMENS[name];
  return (
    <motion.svg
      viewBox="0 0 200 240"
      className={`botanical-art ${tone === "dark" ? "botanical-art--dark" : ""} ${className}`}
      aria-hidden="true"
      focusable="false"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.35 }}
    >
      <Drawing />
    </motion.svg>
  );
}
