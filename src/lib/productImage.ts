import { BACKEND_URL, type Product } from "@/lib/api";

/** Best available catalog image URL for a product, or null. */
export function productImageUrl(p: Pick<Product, "image" | "images" | "pImages"> | null | undefined): string | null {
  const raw = p?.image?.secureUrl || p?.images?.[0]?.secureUrl || p?.pImages?.[0] || null;
  if (!raw) return null;
  return raw.startsWith("http") ? raw : `${BACKEND_URL}/uploads/products/${encodeURIComponent(raw)}`;
}
