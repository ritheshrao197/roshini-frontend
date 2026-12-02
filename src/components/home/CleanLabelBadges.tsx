import React from "react";

/* Hairline seals for the clean-label promise. Each icon is drawn on a 32×32
   grid and inherits currentColor; the "no X" icons share one slash so they
   read as a family. Text stays the accessible label; the SVGs are decorative. */

const Slash = () => <path className="line-art" d="M7 25 25 7" />;

const ICONS: Record<string, React.ReactNode> = {
  natural: (
    <>
      {/* leaf with midrib and veins */}
      <path className="line-art" d="M8 24c0-10 6-16 17-17-1 11-7 17-17 17Z" />
      <path className="line-art" d="M8 24 19 13M13 19h4M16 16v-3" />
    </>
  ),
  sugar: (
    <>
      {/* sugar cube in isometric */}
      <path className="line-art" d="M9 12 16 8l7 4v8l-7 4-7-4Z" />
      <path className="line-art" d="M9 12l7 4 7-4M16 16v8" />
      <Slash />
    </>
  ),
  maida: (
    <>
      {/* refined-flour sack, tied at the neck */}
      <path className="line-art" d="M12 10h8M13 10c-4 3-5 8-4 13h14c1-5 0-10-4-13" />
      <path className="line-art" d="M13 7c1 1 2 2 3 3 1-1 2-2 3-3" />
      <Slash />
    </>
  ),
  palm: (
    <>
      {/* oil drop */}
      <path className="line-art" d="M16 7c4 5 7 9 7 12a7 7 0 0 1-14 0c0-3 3-7 7-12Z" />
      <path className="line-art" d="M13 19a3 3 0 0 0 3 3" />
      <Slash />
    </>
  ),
  preservatives: (
    <>
      {/* lab flask */}
      <path className="line-art" d="M13 7h6M14 7v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V7" />
      <path className="line-art" d="M11 19h10" />
      <Slash />
    </>
  ),
  fssai: (
    <>
      {/* shield with a check: licensed food business */}
      <path className="line-art" d="M16 6 8 9v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V9Z" />
      <path className="line-art" d="m12 16 3 3 5-6" />
    </>
  ),
  home: (
    <>
      {/* home kitchen */}
      <path className="line-art" d="M7 15 16 7l9 8M9 13v12h14V13" />
      <path className="line-art" d="M14 25v-6h4v6" />
    </>
  ),
};

export const CLEAN_LABEL = [
  { icon: "natural", label: "100% natural" },
  { icon: "sugar", label: "Zero added sugar" },
  { icon: "maida", label: "No maida" },
  { icon: "palm", label: "No palm oil" },
  { icon: "preservatives", label: "No preservatives" },
] as const;

export function CleanLabelSeal({ icon, size = 56 }: { icon: keyof typeof ICONS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      {/* double-ruled stamp ring */}
      <circle className="line-art" cx="16" cy="16" r="15" opacity=".9" />
      <circle className="line-art" cx="16" cy="16" r="13.2" opacity=".35" />
      <g transform="translate(16 16) scale(.62) translate(-16 -16)">{ICONS[icon]}</g>
    </svg>
  );
}

export default function CleanLabelBadges({ tone = "light" }: { tone?: "light" | "dark" }) {
  const color = tone === "dark" ? "var(--turmeric)" : "var(--curry-leaf)";
  const text = tone === "dark" ? "var(--parchment)" : "var(--ragi)";
  return (
    <ul className="flex flex-wrap justify-center gap-x-4 gap-y-6" aria-label="Our clean-label promise">
      {CLEAN_LABEL.map((b) => (
        <li key={b.icon} className="flex w-[29%] flex-col items-center gap-2.5 text-center sm:w-auto sm:flex-1" style={{ color }}>
          <CleanLabelSeal icon={b.icon} />
          <span className="text-sm font-medium leading-tight" style={{ color: text }}>{b.label}</span>
        </li>
      ))}
    </ul>
  );
}
