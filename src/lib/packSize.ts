import type { ProductVariant } from "@/lib/api";

/** "500g", "500 gm", "1kg", "1.5 Kg" → grams. null if the label isn't a weight. */
export function gramsOf(label?: string | null): number | null {
  if (!label) return null;
  const m = label.trim().toLowerCase().match(/^(\d+(?:\.\d+)?)\s*(kg|kgs|g|gm|gms|gram|grams)\b/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return m[2].startsWith("k") ? Math.round(n * 1000) : Math.round(n);
}

export const per100g = (price: number, grams: number | null) =>
  grams && grams > 0 ? (price / grams) * 100 : null;

/** Variants sorted smallest → largest pack, with per-100g price and the
 *  saving versus buying the same weight in the smallest pack. */
export function packOptions(variants: ProductVariant[]) {
  const withGrams = variants.map((v) => ({ v, grams: gramsOf(v.weight) }));
  const sorted = [...withGrams].sort((a, b) => (a.grams ?? Infinity) - (b.grams ?? Infinity));
  const base = sorted.find((o) => o.grams);
  const baseRate = base ? per100g(base.v.price, base.grams) : null;
  return sorted.map(({ v, grams }) => {
    const rate = per100g(v.price, grams);
    const save = baseRate && rate && grams ? Math.floor(((baseRate - rate) * grams) / 100) : 0;
    return { variant: v, grams, per100g: rate, save: save >= 5 ? save : 0 };
  });
}
