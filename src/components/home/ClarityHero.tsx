import React from "react";
import Link from "next/link";
import type { Product } from "@/lib/api";
import { productImageUrl } from "@/lib/productImage";
import { CleanLabelSeal } from "@/components/home/CleanLabelBadges";
import HeroProductStack, { type StackItem } from "@/components/home/HeroProductStack";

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
export default function ClarityHero({ products }: { products: Product[] }) {
  const find = (re: RegExp) => products.find((p) => re.test(p.pName));
  const flagship = find(/nutrimix/i) ?? products[0];
  const frontImage = productImageUrl(flagship);
  const companions: StackItem[] = [find(/glyco/i), find(/sprouted ragi/i)]
    .filter((p): p is Product => !!p && p._id !== flagship?._id)
    .map((p) => ({ id: p._id, image: productImageUrl(p) }))
    .filter((p): p is StackItem => !!p.image);

  return (
    <section className="clarity-hero relative overflow-hidden px-4 sm:px-6 lg:px-8" style={{ background: "var(--parchment)" }}>
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 py-8 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
        <div>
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

        {flagship && frontImage && (
          <div className="hero-reveal-product hidden justify-center lg:flex">
            <HeroProductStack
              front={{
                id: flagship._id,
                image: frontImage,
                name: flagship.pName,
                price: flagship.pVariants?.length ? Math.min(...flagship.pVariants.map((v) => v.price)) : flagship.pPrice,
                pricePrefix: flagship.pVariants && flagship.pVariants.length > 1 ? "From" : undefined,
                href: `/product/${flagship.slug || flagship._id}`,
              }}
              companions={companions}
            />
          </div>
        )}
      </div>
    </section>
  );
}
