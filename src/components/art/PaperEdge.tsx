import React from "react";

/* Organic section edges. Each sits on top of the section it belongs to, in
   that section's own colour, and overlaps whatever section comes before it,
   so admin reordering of the homepage never breaks a divider. `below` hangs
   it from the bottom instead, over the section that follows. The parent must
   be position:relative and must not clip overflow. */

const W = 2880;
const H = 40;

/** Small seeded generator: the edge must be identical on server and client. */
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/** A torn edge: a slow drift with short, uneven fibres on top of it. */
function torn(seed: number, base: number) {
  const rand = rng(seed);
  let d = `M0 ${H}`;
  for (let x = 0; x <= W; x += 5 + rand() * 13) {
    const drift = Math.sin(x / 170 + seed) * 4 + Math.sin(x / 61 + seed * 2) * 2;
    d += `L${x.toFixed(1)} ${(base + drift + (rand() - 0.5) * 6).toFixed(1)}`;
  }
  return `${d}L${W} ${base}V${H}Z`;
}

/** An uneven hand-drawn wave: no two crests share a height or width. */
function waveLine(seed: number) {
  const rand = rng(seed);
  let d = `M0 20`;
  let up = true;
  for (let x = 0; x < W; up = !up) {
    const w = 150 + rand() * 130;
    const y = up ? 6 + rand() * 7 : 25 + rand() * 7;
    d += `S${(x + w * 0.5).toFixed(1)} ${y.toFixed(1)} ${(x + w).toFixed(1)} ${(up ? 16 : 22) + (rand() - 0.5) * 3 | 0}`;
    x += w;
  }
  return d;
}

export default function PaperEdge({ color, kind = "torn", seed = 7, below = false }: { color: string; kind?: "torn" | "wave"; seed?: number; below?: boolean }) {
  const line = kind === "wave" ? waveLine(seed) : "";
  return (
    <svg className={below ? "paper-edge paper-edge--below" : "paper-edge"} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      {kind === "torn" ? (
        <>
          {/* the pale fibres a tear exposes, then the sheet itself */}
          <path d={torn(seed, 17)} fill="var(--paper-fibre)" />
          <path d={torn(seed + 4, 25)} fill={color} />
        </>
      ) : (
        <>
          <path d={`${line}V${H}H0Z`} fill={color} />
          <path d={line} fill="none" stroke="var(--terracotta)" strokeOpacity=".45" strokeWidth="1.5" transform="translate(0 5)" />
        </>
      )}
    </svg>
  );
}
