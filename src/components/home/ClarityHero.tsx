import React from "react";
import Link from "next/link";
import { getImageProps } from "next/image";
import PaperEdge from "@/components/art/PaperEdge";
import { CleanLabelSeal } from "@/components/home/CleanLabelBadges";

const TRUST = [
  { icon: "fssai", label: "FSSAI licensed" },
  { icon: "natural", label: "100% natural ingredients" },
  { icon: "sugar", label: "Zero added sugar" },
  { icon: "home", label: "Homemade in Karnataka" },
] as const;

/**
 * Fixed first screen: what this is, who makes it and what's not in it,
 * readable in about three seconds and complete without scrolling on a
 * 390×844 phone. The admin-managed slider follows directly below.
 */
export default function ClarityHero() {
  // One <picture>, so phones never download the wide artwork.
  const art = { alt: "", loading: "eager", fetchPriority: "high" } as const;
  const { props: wide } = getImageProps({ ...art, src: "/art/hero-harvest.webp", width: 1920, height: 1080 });
  const { props: small } = getImageProps({ ...art, src: "/art/hero-harvest-mobile.webp", width: 900, height: 858 });

  return (
    <section className="clarity-hero relative px-4 sm:px-6 lg:px-8" style={{ background: "var(--parchment)" }}>
      <PaperEdge color="var(--parchment)" seed={5} below />
      <picture>
        <source media="(min-width: 1024px)" srcSet={wide.srcSet ?? wide.src} width={1920} height={1080} />
        <img {...small} alt="" className="clarity-hero-art" />
      </picture>
      <div className="clarity-hero-copy relative mx-auto flex max-w-7xl items-center pt-8 sm:pt-14 lg:py-16">
        <div className="lg:w-[44%]">
          <h1
            className="hero-reveal"
            style={{ color: "var(--ragi)", fontSize: "clamp(2.25rem, 3.6vw + 1rem, 4.25rem)", lineHeight: 1.04, animationDelay: ".04s" }}
          >
            Millet health mixes, made at home in Karnataka
          </h1>
          <p className="hero-reveal mt-4 max-w-xl text-lg sm:text-xl leading-relaxed" style={{ color: "var(--text)", animationDelay: ".12s" }}>
            Ragi, kodo, jowar and nuts, slow-roasted in small batches. Zero added sugar, no maida, no palm oil.
          </p>

          <div className="hero-reveal mt-7 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: ".2s" }}>
            <Link href="/shop" className="btn-primary btn-lg justify-center rounded-xl">
              Shop all mixes
            </Link>
            <Link
              href="#find-your-mix"
              className="btn-lg inline-flex items-center justify-center rounded-xl px-6 font-semibold"
              style={{ color: "var(--ragi)", border: "1.5px solid var(--ragi)", minHeight: 48 }}
            >
              Find your mix in 15s
            </Link>
          </div>

          <ul
            className="hero-reveal mt-8 grid grid-cols-2 gap-x-4 gap-y-3 sm:flex sm:flex-wrap sm:gap-x-6"
            style={{ animationDelay: ".28s" }}
            aria-label="Why families trust us"
          >
            {TRUST.map((t) => (
              <li key={t.icon} className="flex items-center gap-2.5 text-sm font-medium leading-tight" style={{ color: "var(--ragi)" }}>
                <span style={{ color: "var(--curry-leaf)" }} className="flex-shrink-0">
                  <CleanLabelSeal icon={t.icon} size={34} />
                </span>
                {t.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
