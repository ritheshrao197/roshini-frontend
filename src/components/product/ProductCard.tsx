"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Product, ProductVariant, BACKEND_URL } from "@/lib/api";
import { getCart, addToCart, updateQuantity } from "@/lib/cart";
import { openCartDrawer } from "@/lib/cartDrawer";
import { packOptions } from "@/lib/packSize";
import AnimatedPrice from "@/components/common/AnimatedPrice";
import BotanicalArt, { type Specimen } from "@/components/art/BotanicalArt";
import { MIXES } from "@/lib/productIngredients";

interface ProductCardProps {
  product: Product;
  /** Pins this card to one specific variant (own name suffix, price, stock,
   *  cart identity). Without it, a product with variants gets a pack-size
   *  selector on the card instead. */
  variant?: ProductVariant;
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

// Tilt follows the pointer through a spring so it settles instead of snapping.
const TILT_SPRING = { stiffness: 220, damping: 20, mass: 0.5 };
const MAX_TILT = 6; // degrees
const PRESS = { scale: 0.94 };
const SWAP = { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -6 }, transition: { duration: 0.18 } };

/** Two soft pools of colour, like watercolour bleeding into paper. */
const washBackground = (c: string) =>
  `radial-gradient(60% 46% at 72% 24%, color-mix(in srgb, ${c} 34%, transparent), transparent 72%), ` +
  `radial-gradient(52% 40% at 20% 70%, color-mix(in srgb, ${c} 24%, transparent), transparent 74%), var(--parchment-light)`;

/** Which specimen is sketched behind the pack. */
const SPECIMEN_FOR: [RegExp, Specimen][] = [
  [/choco|cocoa/i, "cocoa"],
  [/sprouted/i, "sprout"],
  [/turmeric|haldi|spice|masala/i, "turmeric"],
  [/ragi|nutri|millet|malt/i, "ragi"],
];

export default function ProductCard({ product, variant: fixedVariant }: ProductCardProps) {
  const packs = !fixedVariant && product.pVariants?.length ? packOptions(product.pVariants) : [];
  // Default to the admin's first-listed variant, as the product page does.
  const [selectedWeight, setSelectedWeight] = useState(product.pVariants?.[0]?.weight);
  const variant = fixedVariant ?? packs.find((p) => p.variant.weight === selectedWeight)?.variant ?? packs[0]?.variant;
  const selectedPack = packs.find((p) => p.variant === variant);
  const [quantity, setQuantity] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const canTiltRef = useRef(false);

  const rotateX = useSpring(useMotionValue(0), TILT_SPRING);
  const rotateY = useSpring(useMotionValue(0), TILT_SPRING);
  // Depth: the sketch drifts against the pointer, the stamps lean toward it.
  const washX = useTransform(rotateY, (v) => v * -1.6);
  const washY = useTransform(rotateX, (v) => v * 1.6);
  const stampX = useTransform(rotateY, (v) => v * 1.5);
  const stampY = useTransform(rotateX, (v) => v * -1.5);

  // A variant-card's cart identity matches the composite id already used by
  // ProductInteractiveDetails' AddToCartButton (`${productId}-${weight}`),
  // so a variant added from here and later changed on the product page (or
  // vice versa) resolve to the same cart line instead of two separate ones.
  const cartId = variant ? `${product._id}-${variant.weight}` : product._id;

  useEffect(() => {
    canTiltRef.current =
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const handleTiltMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canTiltRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateY.set((px - 0.5) * 2 * MAX_TILT);
    rotateX.set((0.5 - py) * 2 * MAX_TILT);
  };

  const handleTiltLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const refreshCartQuantity = () => {
    const cart = getCart();
    const item = cart.find((i) => i.id === cartId);
    setQuantity(item ? item.quantitiy : 0);
  };

  const refreshWishlist = () => {
    const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
    setIsWishlisted(wishlist.includes(product._id));
  };

  useEffect(() => {
    refreshCartQuantity();
    refreshWishlist();
    window.addEventListener("cart_updated", refreshCartQuantity);
    window.addEventListener("wishlist_updated", refreshWishlist);
    return () => {
      window.removeEventListener("cart_updated", refreshCartQuantity);
      window.removeEventListener("wishlist_updated", refreshWishlist);
    };
  }, [cartId]);

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
    let updated: string[];
    if (isWishlisted) {
      updated = wishlist.filter((id: string) => id !== product._id);
      setIsWishlisted(false);
    } else {
      updated = [...wishlist, product._id];
      setIsWishlisted(true);
    }
    localStorage.setItem("wishlist", JSON.stringify(updated));
    window.dispatchEvent(new Event("wishlist_updated"));
  };

  const imageUrl =
    product.image?.secureUrl ||
    product.images?.[0]?.secureUrl ||
    (product.pImages && product.pImages.length > 0
      ? product.pImages[0].startsWith("http")
        ? product.pImages[0]
        : `${BACKEND_URL}/uploads/products/${encodeURIComponent(product.pImages[0])}`
      : "/images/product-placeholder.jpg");

  const productSlug =
    product.slug ||
    product._id ||
    product.pName.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  const categoryName =
    typeof product.pCategory === "object"
      ? product.pCategory.cName
      : "Homemade";

  const specimen = SPECIMEN_FOR.find(([re]) => re.test(product.pName))?.[1] ?? "amla";
  const washColor = MIXES.find((m) => m.match.test(product.pName))?.palette?.accent ?? "var(--terracotta)";
  const stamps = ["Zero added sugar", /sprouted/i.test(product.pName) ? "Sprouted grain" : "100% natural"];

  const isOutOfStock = variant ? variant.quantity === 0 : product.pQuantity === 0;

  const displayName = variant ? `${product.pName} - ${variant.weight}` : product.pName;

  // Only relevant when this card represents the whole product (no `variant`
  // passed) and the product itself has multiple variants — shown as a range.
  // When `variant` is set, the card already represents one exact price.
  const hasVariants = !variant && !!product.pVariants && product.pVariants.length > 0;
  const variantPrices = hasVariants ? product.pVariants!.map((v) => v.price) : [];
  const minVariantPrice = hasVariants ? Math.min(...variantPrices) : product.pPrice;
  const maxVariantPrice = hasVariants ? Math.max(...variantPrices) : product.pPrice;

  const priceLabel = variant
    ? inrFormatter.format(variant.price)
    : hasVariants && minVariantPrice !== maxVariantPrice
    ? `${inrFormatter.format(minVariantPrice)} - ${inrFormatter.format(maxVariantPrice)}`
    : inrFormatter.format(hasVariants ? minVariantPrice : product.pPrice);

  const addThisToCart = () => {
    const pImage = product.pImages?.[0] || product.image?.secureUrl || product.images?.[0]?.secureUrl || "/images/product-placeholder.jpg";
    if (variant) {
      addToCart(cartId, variant.price, displayName, pImage, 1, product._id, variant._id || variant.weight, variant.weight);
    } else {
      addToCart(product._id, product.pPrice, product.pName, pImage);
    }
    openCartDrawer();
  };

  const stop = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const cartControl = isOutOfStock ? (
    <span className="quantity-control flex items-center gap-1.5 px-3 py-2 text-sm font-semibold select-none">
      Sold out
    </span>
  ) : (
    <AnimatePresence mode="wait" initial={false}>
      {quantity > 0 ? (
        <motion.div key="qty" {...SWAP} className="quantity-control flex items-center overflow-hidden rounded-lg">
          <motion.button
            type="button"
            whileTap={PRESS}
            onClick={(e) => { stop(e); updateQuantity(cartId, quantity - 1); }}
            aria-label={`Decrease quantity of ${displayName}`}
            className="px-2.5 py-1.5 text-base font-bold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-brown)]"
          >
            −
          </motion.button>
          <span className="tabular px-2 text-sm font-bold min-w-[24px] text-center select-none overflow-hidden" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={quantity}
                className="inline-block"
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              >
                {quantity}
              </motion.span>
            </AnimatePresence>
          </span>
          <motion.button
            type="button"
            whileTap={PRESS}
            onClick={(e) => { stop(e); updateQuantity(cartId, quantity + 1); }}
            aria-label={`Increase quantity of ${displayName}`}
            className="px-2.5 py-1.5 text-base font-bold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-brown)]"
          >
            +
          </motion.button>
        </motion.div>
      ) : (
        <motion.button
          key="add"
          {...SWAP}
          type="button"
          whileTap={PRESS}
          onClick={(e) => { stop(e); addThisToCart(); }}
          className="btn-primary btn-sm rounded-lg flex items-center gap-1.5 text-sm cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Add to cart
        </motion.button>
      )}
    </AnimatePresence>
  );

  return (
    <div className="product-card card-interactive group relative flex h-full flex-col overflow-hidden" style={{ perspective: 900 }}>
      {/* Image — tilts toward the pointer as a flat 2.5D plane */}
      <motion.div
        onPointerMove={handleTiltMove}
        onPointerLeave={handleTiltLeave}
        style={{ rotateX, rotateY }}
        className="product-card-image relative overflow-hidden will-change-transform"
      >
        <Link
          href={`/product/${productSlug}`}
          aria-hidden="true"
          tabIndex={-1}
          className="block absolute inset-0"
        >
          <motion.span style={{ x: washX, y: washY, background: washBackground(washColor) }} className="product-card-wash">
            <BotanicalArt name={specimen} className="absolute -right-6 -top-3 h-[78%] w-auto" />
          </motion.span>
          <span className="product-card-plate">
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          </span>
        </Link>

        <motion.ul style={{ x: stampX, y: stampY }} className="product-card-stamps" aria-label="Clean label">
          {stamps.map((s) => <li key={s}>{s}</li>)}
        </motion.ul>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {Number(product.pOffer) > 0 && (
            <span className="product-card-badge product-card-offer text-xs font-bold px-2.5 py-1">
              {product.pOffer}% off
            </span>
          )}
          {isOutOfStock && (
            <span className="product-card-badge product-card-stock text-xs font-bold px-2.5 py-1">
              Sold out
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={toggleWishlist}
          aria-label={isWishlisted ? `Remove ${displayName} from wishlist` : `Add ${displayName} to wishlist`}
          aria-pressed={isWishlisted}
          className="absolute top-3 right-3 z-10 cursor-pointer rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <motion.span
            whileTap={{ scale: 0.85 }}
            className="product-wishlist w-9 h-9 flex items-center justify-center shadow-sm"
          >
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true"
              fill={isWishlisted ? "var(--spice-red, #B3261E)" : "none"}
              stroke={isWishlisted ? "var(--spice-red, #B3261E)" : "var(--ragi)"} strokeWidth={1.6} strokeLinejoin="round">
              <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
            </svg>
          </motion.span>
        </button>

        {/* Quick view: revealed on hover for mouse users, always reachable by keyboard and touch. */}
        <button
          type="button"
          onClick={(e) => { stop(e); setQuickViewOpen(true); }}
          className="absolute right-4 bottom-4 z-10 h-11 min-h-0 rounded-lg px-4 py-0 text-sm font-semibold backdrop-blur-sm transition-[opacity,transform] duration-200 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 motion-reduce:translate-y-0 cursor-pointer"
          style={{ background: "color-mix(in srgb, var(--flour) 88%, transparent)", color: "var(--ragi)" }}
        >
          Quick view<span className="sr-only">: {displayName}</span>
        </button>
      </motion.div>

      {/* Details */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 gap-2 sm:gap-2.5">
        <span className="site-muted text-sm">{categoryName}</span>

        <Link href={`/product/${productSlug}`} className="hit-44 block">
          <h3 className="product-card-title text-lg leading-snug group-hover:opacity-80 transition-opacity">
            {/* The pack chips already name the size, so the title doesn't repeat it. */}
            {packs.length > 1 ? product.pName : displayName}
          </h3>
        </Link>

        <p className="site-muted text-sm leading-relaxed line-clamp-2 my-0.5">
          {product.pDescription}
        </p>

        {packs.length > 1 ? (
          <div role="radiogroup" aria-label="Pack size" className="flex flex-wrap gap-2 my-1">
            {packs.map((p) => {
              const on = p.variant === variant;
              return (
                <motion.button
                  key={p.variant._id || p.variant.weight}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  whileTap={PRESS}
                  onClick={(e) => { stop(e); setSelectedWeight(p.variant.weight); }}
                  className="relative h-11 min-h-11 overflow-visible rounded-xl px-4 text-sm font-semibold cursor-pointer"
                  style={{
                    letterSpacing: 0,
                    color: on ? "var(--flour)" : "var(--ragi)",
                    background: on ? "var(--ragi)" : "transparent",
                    border: `1.5px solid ${on ? "var(--ragi)" : "var(--border)"}`,
                    transition: "background-color .2s, color .2s, border-color .2s",
                  }}
                >
                  {p.variant.weight}
                  {p.save > 0 && (
                    <span className="absolute -top-2 -right-2 rounded-full px-1.5 text-[11px] font-bold leading-5" style={{ background: "var(--turmeric)", color: "var(--ragi)" }} aria-hidden="true">
                      Save
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        ) : null}

        {/* Price + CTA */}
        <div className="product-card-footer flex items-center justify-between gap-2 pt-3 mt-auto">
          <div className="min-w-0">
            {variant ? (
              <AnimatedPrice value={variant.price} className="product-card-price text-xl" />
            ) : (
              <span className="product-card-price text-xl">{priceLabel}</span>
            )}
            {selectedPack?.per100g != null && (
              <span className="block text-xs tabular" style={{ color: "var(--text-muted)" }}>
                ₹{selectedPack.per100g.toFixed(1)}/100g
                {selectedPack.save > 0 && (
                  <span className="ml-1.5 font-semibold" style={{ color: "var(--curry-leaf)" }}>Save ₹{selectedPack.save}</span>
                )}
              </span>
            )}
            {!variant && !hasVariants && Number(product.pOffer) > 0 && (
              <span className="site-muted text-sm line-through ml-2 tabular">
                {inrFormatter.format(Math.round(product.pPrice / (1 - Number(product.pOffer) / 100)))}
              </span>
            )}
          </div>
          {cartControl}
        </div>
      </div>

      <QuickView
        open={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
        imageUrl={imageUrl}
        name={displayName}
        price={priceLabel}
        description={product.pDescription}
        href={`/product/${productSlug}`}
        cartControl={cartControl}
      />
    </div>
  );
}

function QuickView({
  open,
  onClose,
  imageUrl,
  name,
  price,
  description,
  href,
  cartControl,
}: {
  open: boolean;
  onClose: () => void;
  imageUrl: string;
  name: string;
  price: string;
  description?: string;
  href: string;
  cartControl: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  // The native dialog gives us the top layer, focus trapping, Esc to close
  // and focus return to the Quick view button for free.
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      aria-label={`Quick view: ${name}`}
      className="m-auto w-[min(92vw,52rem)] max-h-[90dvh] rounded-2xl p-0 backdrop:bg-[rgba(58,34,22,0.55)] backdrop:backdrop-blur-[2px]"
      style={{ background: "var(--flour)", color: "var(--text)" }}
    >
      {open && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="grid grid-cols-1 sm:grid-cols-2"
        >
          <div className="relative aspect-square sm:aspect-auto sm:min-h-[22rem]" style={{ background: "var(--parchment)" }}>
            <Image src={imageUrl} alt={name} fill sizes="(max-width: 640px) 92vw, 26rem" className="object-cover" />
          </div>
          <div className="flex flex-col gap-4 p-6 sm:p-8">
            <h2 className="pr-10 text-2xl sm:text-3xl leading-tight" style={{ color: "var(--ragi)" }}>{name}</h2>
            <p className="product-card-price text-2xl">{price}</p>
            {description && <p className="text-base leading-relaxed line-clamp-6" style={{ color: "var(--text-muted)" }}>{description}</p>}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-4" style={{ borderTop: "1px solid var(--border)" }}>
              {cartControl}
              <Link href={href} className="text-base font-semibold link-underline" style={{ color: "var(--ragi)" }}>
                See full details
              </Link>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
            className="absolute right-3 top-3 grid h-10 w-10 min-h-0 place-items-center rounded-full p-0 cursor-pointer"
            style={{ background: "var(--flour)", color: "var(--ragi)" }}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </motion.div>
      )}
    </dialog>
  );
}
