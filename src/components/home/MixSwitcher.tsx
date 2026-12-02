"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import type { Product } from "@/lib/api";
import { COMPARED_MIXES, INGREDIENTS, MIXES } from "@/lib/productIngredients";
import { productImageUrl } from "@/lib/productImage";
import IngredientIcon from "@/components/home/IngredientIcon";
import PaperEdge from "@/components/art/PaperEdge";

const SWITCH = { type: "spring", stiffness: 300, damping: 32 } as const;
const SWIPE_PX = 60;

/**
 * "Find your mix": pick who it's for (or swipe between mixes) and the card
 * changes colour, goal, ingredients and "best for" in place. Colour changes
 * are a crossfade between stacked layers, so only opacity and transform
 * animate.
 */
export default function MixSwitcher({ products }: { products: Product[] }) {
  const mixes = COMPARED_MIXES.map((k) => MIXES.find((m) => m.key === k)!);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const mix = mixes[index];
  const ink = mix.palette!.ink;
  const product = products.find((p) => mix.match.test(p.pName));
  const image = productImageUrl(product);
  const fromPrice = product
    ? product.pVariants?.length
      ? Math.min(...product.pVariants.map((v) => v.price))
      : product.pPrice
    : null;

  const go = (next: number) => {
    const n = (next + mixes.length) % mixes.length;
    setDirection(n > index || (index === mixes.length - 1 && n === 0) ? 1 : -1);
    setIndex(n);
  };
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE_PX) go(index + 1);
    else if (info.offset.x > SWIPE_PX) go(index - 1);
  };

  return (
    <section id="find-your-mix" className="relative scroll-mt-24 py-16 md:py-24 px-4 sm:px-6 lg:px-8" style={{ background: "var(--parchment)" }}>
      <PaperEdge color="var(--parchment)" seed={37} />
      <div className="mx-auto max-w-6xl">
        <h2 style={{ color: "var(--ragi)", fontSize: "clamp(2rem, 2.5vw + 1.25rem, 3.25rem)" }}>Find your mix</h2>
        <p className="mt-2 text-lg" style={{ color: "var(--text-muted)" }} id="finder-q">Who is it for?</p>

        <div role="radiogroup" aria-labelledby="finder-q" className="mt-5 flex flex-wrap gap-2.5">
          {mixes.map((m, i) => {
            const on = i === index;
            return (
              <button
                key={m.key}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => go(i)}
                className="relative h-12 min-h-12 rounded-full px-5 text-base font-medium cursor-pointer"
                style={{ letterSpacing: 0, color: on ? "var(--flour)" : "var(--ragi)", border: "1.5px solid var(--ragi)", background: "transparent", transition: "color .2s" }}
              >
                {on && (
                  <motion.span layoutId="finder-pill" transition={SWITCH} className="absolute inset-0 -z-0 rounded-full" style={{ background: "var(--ragi)" }} aria-hidden="true" />
                )}
                <span className="relative">{m.finderLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="relative mt-8 overflow-hidden rounded-[2rem]">
          {/* Palette layers: one per mix, crossfaded. */}
          {mixes.map((m, i) => (
            <motion.div
              key={m.key}
              aria-hidden="true"
              className="absolute inset-0"
              style={{ background: m.palette!.surface }}
              initial={false}
              animate={{ opacity: i === index ? 1 : 0 }}
              transition={{ duration: 0.35 }}
            />
          ))}

          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={onDragEnd}
            className="relative touch-pan-y cursor-grab active:cursor-grabbing"
          >
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={mix.key}
                custom={direction}
                initial={{ opacity: 0, x: direction * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -40, transition: { duration: 0.15 } }}
                transition={SWITCH}
                className="grid grid-cols-1 gap-8 p-6 sm:p-10 md:grid-cols-[1fr_1.1fr] md:items-center"
                style={{ color: ink }}
                aria-live="polite"
              >
                {/* The mix's botanical plate, with the real pack pinned over its corner. */}
                <div className="relative mx-auto mb-4 w-full max-w-[19rem] md:mb-0 md:max-w-sm">
                  <div className="relative aspect-square overflow-hidden rounded-[1.25rem]" style={{ boxShadow: `0 0 0 1.5px color-mix(in srgb, ${ink} 28%, transparent)` }}>
                    <Image src={mix.art!} alt="" fill sizes="(max-width: 768px) 19rem, 24rem" className="object-cover" draggable={false} />
                  </div>
                  {image && (
                    <div className="absolute -bottom-5 -right-3 aspect-square w-[38%] rotate-3 overflow-hidden rounded-lg border-[5px] shadow-lg" style={{ borderColor: "var(--flour)", background: "var(--flour)" }}>
                      <Image src={image} alt={product?.pName ?? mix.name} fill sizes="10rem" className="object-cover" draggable={false} />
                    </div>
                  )}
                </div>

                <div>
                  <span className="inline-block rounded-full px-3 py-1 text-sm font-semibold" style={{ background: mix.palette!.accent, color: mix.key === "chocobite" ? "var(--ragi)" : "var(--flour)" }}>
                    {mix.goalBadge}
                  </span>
                  <h3 className="mt-3" style={{ color: ink, fontSize: "clamp(2rem, 2vw + 1.25rem, 3rem)" }}>{mix.name}</h3>
                  <p className="mt-1 text-lg" style={{ color: ink, opacity: 0.85 }}>{mix.taste}</p>

                  <p className="mt-6 text-sm font-semibold" style={{ color: ink }}>Key ingredients</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {mix.highlights.slice(0, 6).map((id) => {
                      const ing = INGREDIENTS.find((i) => i.id === id)!;
                      return (
                        <li key={id} className="flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-3 text-sm" style={{ border: `1px solid color-mix(in srgb, ${ink} 30%, transparent)` }}>
                          <span style={{ color: mix.palette!.accent }}><IngredientIcon id={id} size={24} /></span>
                          {ing.name}
                        </li>
                      );
                    })}
                  </ul>

                  <dl className="mt-6 space-y-1 text-base">
                    <div className="flex gap-2"><dt className="font-semibold">Best for:</dt><dd>{mix.idealFor}</dd></div>
                    <div className="flex gap-2"><dt className="font-semibold">Added sugar:</dt><dd>None</dd></div>
                  </dl>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    {product ? (
                      <Link href={`/product/${product.slug || product._id}`} className="inline-flex h-12 items-center rounded-xl px-6 text-base font-semibold" style={{ background: ink, color: mix.palette!.surface }} draggable={false}>
                        Shop {mix.name}{fromPrice != null && <span className="ml-2 font-normal opacity-80">from ₹{fromPrice}</span>}
                      </Link>
                    ) : (
                      <span className="text-base font-medium">Coming to the shop soon</span>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <div className="relative flex items-center justify-between px-6 pb-6 sm:px-10" style={{ color: ink }}>
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous mix" className="grid h-11 w-11 min-h-0 place-items-center rounded-full p-0 cursor-pointer" style={{ border: `1.5px solid ${ink}`, color: ink, background: "transparent" }}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
            </button>
            <span className="tabular text-sm font-medium" aria-hidden="true">{index + 1} / {mixes.length}</span>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next mix" className="grid h-11 w-11 min-h-0 place-items-center rounded-full p-0 cursor-pointer" style={{ border: `1.5px solid ${ink}`, color: ink, background: "transparent" }}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
