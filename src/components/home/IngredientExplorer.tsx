"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import type { Product } from "@/lib/api";
import { INGREDIENTS, mixesContaining, type IngredientId } from "@/lib/productIngredients";
import IngredientIcon from "@/components/home/IngredientIcon";
import PaperEdge from "@/components/art/PaperEdge";
import BotanicalArt from "@/components/art/BotanicalArt";

const SPRING = { type: "spring", stiffness: 340, damping: 30 } as const;

/**
 * Ingredient-first explorer: a tray of ten line-drawn ingredients; choosing
 * one reveals how it is traditionally used, one plain nutrition fact, and
 * which of our mixes it is in. Replaces a dense ingredient paragraph.
 */
export default function IngredientExplorer({ products }: { products: Product[] }) {
  const [selected, setSelected] = useState<IngredientId>("ragi");
  const ing = INGREDIENTS.find((i) => i.id === selected)!;
  const foundIn = mixesContaining(selected);
  const hrefFor = (re: RegExp) => {
    const p = products.find((x) => re.test(x.pName));
    return p ? `/product/${p.slug || p._id}` : null;
  };

  return (
    <section id="ingredients" className="relative py-16 md:py-24 px-4 sm:px-6 lg:px-8" style={{ background: "var(--parchment-light)" }}>
      <PaperEdge color="var(--parchment-light)" kind="wave" seed={47} />
      <div className="relative mx-auto max-w-7xl">
        <BotanicalArt name="amla" className="absolute -top-12 right-4 hidden h-48 w-auto lg:block" />
        <div className="max-w-2xl">
          <h2 style={{ fontSize: "clamp(2rem, 2.5vw + 1.25rem, 3.25rem)", color: "var(--ragi)" }}>What&rsquo;s inside</h2>
          <p className="mt-3 text-lg leading-relaxed" style={{ color: "var(--text-muted)" }} id="ing-q">
            Tap an ingredient to see why it&rsquo;s in our mixes.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div role="radiogroup" aria-labelledby="ing-q" className="grid grid-cols-2 content-start gap-2 sm:grid-cols-5 lg:col-span-7 lg:gap-y-5">
            {INGREDIENTS.map((i) => {
              const on = i.id === selected;
              return (
                <button
                  key={i.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setSelected(i.id)}
                  className="relative flex h-auto min-h-[7.5rem] flex-col items-center justify-center gap-1.5 overflow-visible whitespace-normal lg:min-h-[11rem] rounded-2xl px-2 py-3 font-normal cursor-pointer"
                  style={{ letterSpacing: 0, background: "transparent" }}
                >
                  {on && (
                    <motion.span
                      layoutId="ingredient-selected"
                      transition={SPRING}
                      className="absolute inset-0 rounded-2xl"
                      style={{ background: "var(--flour)", boxShadow: "0 0 0 1.5px var(--curry-leaf)" }}
                      aria-hidden="true"
                    />
                  )}
                  <motion.span
                    className="relative"
                    animate={{ scale: on ? 1.08 : 1 }}
                    transition={SPRING}
                    style={{ color: on ? "var(--curry-leaf)" : "var(--text-muted)" }}
                  >
                    <IngredientIcon id={i.id} size={68} draw />
                  </motion.span>
                  <span className="relative font-serif text-base leading-tight" style={{ color: "var(--ragi)" }}>{i.name}</span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={ing.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.14 } }}
                transition={{ duration: 0.28, ease: [0.25, 1, 0.5, 1] }}
                className="rounded-[1.75rem] p-6 sm:p-8"
                style={{ background: "var(--flour)" }}
              >
                <div className="flex items-center gap-4">
                  <span style={{ color: "var(--curry-leaf)" }}><IngredientIcon id={ing.id} size={84} draw /></span>
                  <div>
                    <h3 className="text-3xl" style={{ color: "var(--ragi)" }}>{ing.name}</h3>
                    {ing.aka && <p className="text-base" style={{ color: "var(--text-muted)" }}>{ing.aka}</p>}
                  </div>
                </div>

                <dl className="mt-6 space-y-4">
                  <div>
                    <dt className="text-sm font-semibold" style={{ color: "var(--turmeric-ink)" }}>Traditionally</dt>
                    <dd className="mt-1 text-base leading-relaxed" style={{ color: "var(--text)" }}>{ing.tradition}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold" style={{ color: "var(--curry-leaf)" }}>Nutrition</dt>
                    <dd className="mt-1 text-base leading-relaxed" style={{ color: "var(--text)" }}>{ing.nutrition}</dd>
                  </div>
                </dl>

                <p className="mt-6 text-sm font-semibold" style={{ color: "var(--ragi)" }}>Found in</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {foundIn.map((m) => {
                    const href = hrefFor(m.match);
                    const chip = "inline-flex h-11 items-center rounded-full px-4 text-sm font-medium";
                    return (
                      <li key={m.key}>
                        {href ? (
                          <Link href={href} className={chip} style={{ background: "var(--ragi)", color: "var(--flour)" }}>{m.name}</Link>
                        ) : (
                          <span className={chip} style={{ border: "1px solid var(--border)", color: "var(--text-muted)" }}>{m.name} (soon)</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
