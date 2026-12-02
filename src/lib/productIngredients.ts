/**
 * Ingredient and audience facts for the homepage mix switcher, ingredient
 * explorer and "which mix" comparison. Source: the owner's product &
 * ingredient lists (2026-12-02). Product `ingredients` in the database are
 * currently empty, so this file is the single place to update.
 *
 * Wording is deliberately non-medical (FSSAI): describe the food and the
 * person it suits, never promise a health outcome. No GI figures are shown
 * because none have been lab-tested.
 */

export type IngredientId =
  | "barley" | "ragi" | "kodo" | "jowar" | "almonds"
  | "amla" | "jamun" | "gudmar" | "flax" | "turmeric";

export interface Ingredient {
  id: IngredientId;
  name: string;
  aka?: string;
  /** How Indian kitchens have traditionally used it. */
  tradition: string;
  /** A plain, well-established nutrition fact. No disease claims. */
  nutrition: string;
}

export const INGREDIENTS: Ingredient[] = [
  { id: "ragi", name: "Ragi", aka: "finger millet",
    tradition: "Karnataka's everyday staple, eaten as ragi mudde and ragi malt for generations.",
    nutrition: "Naturally rich in calcium and dietary fibre." },
  { id: "barley", name: "Barley",
    tradition: "Simmered into barley water in Indian homes on hot days.",
    nutrition: "A whole grain with soluble fibre (beta-glucan)." },
  { id: "kodo", name: "Kodo millet",
    tradition: "An old Deccan millet, cooked just like rice.",
    nutrition: "Whole grain with fibre and plant protein." },
  { id: "jowar", name: "Jowar", aka: "sorghum",
    tradition: "Patted into jolada rotti across north Karnataka.",
    nutrition: "Naturally gluten-free, with fibre and iron." },
  { id: "almonds", name: "Almonds",
    tradition: "Soaked overnight and eaten first thing in the morning.",
    nutrition: "Plant protein, vitamin E and good fats." },
  { id: "amla", name: "Amla", aka: "Indian gooseberry",
    tradition: "The heart of chyawanprash, and a favourite pickle.",
    nutrition: "One of the richest natural sources of vitamin C." },
  { id: "jamun", name: "Jamun seed", aka: "Indian blackberry",
    tradition: "Dried in the sun and ground to powder in traditional kitchens.",
    nutrition: "Contains natural plant polyphenols." },
  { id: "gudmar", name: "Gudmar", aka: "gymnema leaf",
    tradition: "A bitter leaf long used in Ayurvedic cooking.",
    nutrition: "Its bitterness comes from natural gymnemic acids." },
  { id: "flax", name: "Flaxseed",
    tradition: "Roasted into agase chutney powder, a Karnataka favourite.",
    nutrition: "Plant omega-3 (ALA), fibre and lignans." },
  { id: "turmeric", name: "Turmeric",
    tradition: "In every Indian kitchen, from dal to haldi doodh.",
    nutrition: "Contains curcumin, the pigment behind its golden colour." },
];

export interface MixProfile {
  key: string;
  name: string;
  /** Matches the catalog product, so we can link to it when it is listed. */
  match: RegExp;
  /** One-line "who it is for", also used as the switcher's goal badge. */
  madeFor: string;
  goalBadge: string;
  /** The answer a shopper picks in "Find your mix". */
  finderLabel: string;
  taste: string;
  idealFor: string;
  highlights: IngredientId[];
  /** A short, curated line of the standout ingredients shown to customers.
   *  Not the full recipe: the complete list is on the pack. */
  starIngredients: string;
  /** Always shown, even though the full list is not: covers every allergen
   *  in the full recipe. */
  allergens?: string;
  /** Switcher card colours. ink is ≥7:1 on surface. */
  palette?: { surface: string; ink: string; accent: string };
  /** Square botanical plate in /public/art. */
  art?: string;
}

// Full Nutrimix recipe (owner, 2026-12-02), kept here for reference and so
// the allergen line can be checked against it. Not shown to customers.
//   Finger millet (ragi), foxtail millet, kodo millet, little millet,
//   barnyard millet, green gram, black gram, pigeon pea (toor dal),
//   chickpeas, horse gram, soybean, peanuts, almonds, cashews, pistachios,
//   walnuts, dry dates, white sesame, flax, sunflower, pumpkin, watermelon
//   and chia seeds, cumin, fenugreek, black pepper, cardamom, nutmeg, cloves.
// Ragi ChocoBite = the Nutrimix recipe + cocoa powder.
const NUTRIMIX_ALLERGENS =
  "Contains peanuts, soy, sesame and tree nuts (almonds, cashews, pistachios, walnuts).";

export const MIXES: MixProfile[] = [
  {
    key: "nutrimix",
    name: "Nutrimix",
    match: /nutrimix/i,
    madeFor: "Everyday nutrition for the whole family",
    goalBadge: "Daily family nutrition",
    finderLabel: "The whole family",
    taste: "Nutty and roasted, with cardamom and nutmeg",
    idealFor: "All ages, as a daily drink or porridge",
    highlights: ["ragi", "kodo", "almonds", "flax"],
    starIngredients:
      "Five millets including ragi and kodo, almonds, pistachios, walnuts, chia, flax and pumpkin seeds",
    allergens: NUTRIMIX_ALLERGENS,
    palette: { surface: "#F1DDA2", ink: "#3A2216", accent: "#7E5A0B" },
    art: "/art/nutrimix-art.webp",
  },
  {
    key: "chocobite",
    name: "Ragi ChocoBite",
    match: /choco/i,
    madeFor: "A chocolatey ragi drink for children, suitable from age 1+",
    goalBadge: "For kids, from age 1+",
    finderLabel: "My child",
    taste: "Chocolatey and malty, with real cocoa",
    idealFor: "Children from age 1+, as a milk drink",
    highlights: ["ragi", "kodo", "almonds", "flax"],
    starIngredients:
      "Everything in Nutrimix, including five millets, almonds, pistachios and walnuts, plus real cocoa",
    allergens: NUTRIMIX_ALLERGENS,
    palette: { surface: "#4A2618", ink: "#F6F0E2", accent: "#E2B54A" },
    art: "/art/chocomix-art.webp",
  },
  {
    key: "glycomix",
    name: "GlycoMix",
    match: /glyco/i,
    madeFor: "For adults who are watching their sugar intake",
    goalBadge: "Mindful sugar intake",
    finderLabel: "Someone watching their sugar",
    taste: "Earthy and gently bitter, with warm spices",
    idealFor: "Adults watching their sugar intake",
    highlights: ["barley", "ragi", "kodo", "jowar", "almonds", "amla", "jamun", "gudmar", "flax", "turmeric"],
    starIngredients:
      "Kodo millet, jowar and barley with amla, jamun seed, gudmar, fenugreek and turmeric",
    allergens: "Contains almonds and sesame.",
    palette: { surface: "#DCE6CC", ink: "#1F331C", accent: "#3F6B3A" },
    art: "/art/glycomix-art.webp",
  },
  {
    key: "sprouted-ragi",
    name: "Sprouted Ragi Flour",
    match: /sprouted ragi/i,
    madeFor: "Rotis, porridge and dosa, with ragi that is easier to digest",
    goalBadge: "Everyday cooking",
    finderLabel: "Everyday cooking",
    taste: "Mild and earthy",
    idealFor: "Rotis, porridge and dosa",
    highlights: ["ragi"],
    starIngredients: "100% sprouted ragi (finger millet)",
  },
];

/** The three mixes the switcher and comparison are about, in display order. */
export const COMPARED_MIXES = ["nutrimix", "chocobite", "glycomix"];

export const mixesContaining = (id: IngredientId) => MIXES.filter((m) => m.highlights.includes(id));
