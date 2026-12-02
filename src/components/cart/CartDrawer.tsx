"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { getCart, getCartTotal, removeFromCart, updateQuantity, type CartItem } from "@/lib/cart";
import { BACKEND_URL } from "@/lib/api";
import AnimatedPrice from "@/components/common/AnimatedPrice";
import {
  CART_DRAWER_EVENT,
  DELIVERY_DISCOUNT_AMOUNT,
  DELIVERY_DISCOUNT_THRESHOLD,
} from "@/lib/cartDrawer";

const SPRING = { type: "spring", stiffness: 380, damping: 36 } as const;

const imageFor = (item: CartItem) =>
  item.pImage
    ? item.pImage.startsWith("http") || item.pImage.startsWith("/")
      ? item.pImage
      : `${BACKEND_URL}/uploads/products/${encodeURIComponent(item.pImage)}`
    : "/images/product-placeholder.jpg";

/**
 * Global slide-out cart. Opened by openCartDrawer() (add to cart, header
 * cart icon). It only reads and edits the localStorage cart through lib/cart,
 * so the cart_updated event keeps every other view in sync. Checkout itself
 * (address, delivery quote, coupons, payment) stays on /cart.
 */
export default function CartDrawer() {
  const ref = useRef<HTMLDialogElement>(null);
  // The drawer is open only on the page it was opened on, so any navigation
  // (e.g. "Checkout") closes it without an effect.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const pathname = usePathname();
  const open = openedOn === pathname;
  const setOpen = (v: boolean) => setOpenedOn(v ? pathname : null);

  useEffect(() => {
    const sync = () => {
      setItems(getCart());
      setSubtotal(getCartTotal());
    };
    const onOpen = () => {
      sync();
      setOpenedOn(window.location.pathname);
    };
    sync();
    window.addEventListener("cart_updated", sync);
    window.addEventListener(CART_DRAWER_EVENT, onOpen);
    return () => {
      window.removeEventListener("cart_updated", sync);
      window.removeEventListener(CART_DRAWER_EVENT, onOpen);
    };
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const remaining = Math.max(0, DELIVERY_DISCOUNT_THRESHOLD + 1 - subtotal);
  const progress = Math.min(1, subtotal / (DELIVERY_DISCOUNT_THRESHOLD + 1));
  const count = items.reduce((n, i) => n + i.quantitiy, 0);

  return (
    <dialog
      ref={ref}
      onClose={() => setOpen(false)}
      onClick={(e) => { if (e.target === ref.current) setOpen(false); }}
      aria-label="Your cart"
      className="cart-drawer m-0 ml-auto h-dvh max-h-none w-full max-w-md p-0 backdrop:bg-[rgba(58,34,22,0.45)]"
      style={{ background: "transparent" }}
    >
      {open && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          transition={SPRING}
          className="flex h-full flex-col"
          style={{ background: "var(--flour)", color: "var(--text)" }}
        >
          <header className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
            <h2 className="text-2xl" style={{ color: "var(--ragi)" }}>
              Your cart <span className="font-sans text-base font-medium" style={{ color: "var(--text-muted)" }}>({count})</span>
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close cart"
              className="grid h-11 w-11 min-h-0 place-items-center rounded-full p-0 cursor-pointer"
              style={{ color: "var(--ragi)" }}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </header>

          {items.length > 0 && (
            <div className="px-5 py-4" style={{ background: "var(--parchment-light)" }} aria-live="polite">
              <p className="text-sm" style={{ color: "var(--ragi)" }}>
                {remaining > 0 ? (
                  <>Add <strong className="tabular">₹{Math.ceil(remaining)}</strong> more for <strong>₹{DELIVERY_DISCOUNT_AMOUNT} off delivery</strong></>
                ) : (
                  <>You&rsquo;ve unlocked <strong>₹{DELIVERY_DISCOUNT_AMOUNT} off delivery</strong></>
                )}
              </p>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full" style={{ background: "var(--parchment-deep)" }}>
                <motion.div
                  className="h-full w-full origin-left rounded-full"
                  style={{ background: remaining > 0 ? "var(--turmeric)" : "var(--curry-leaf)" }}
                  initial={false}
                  animate={{ scaleX: progress }}
                  transition={{ type: "spring", stiffness: 160, damping: 24 }}
                />
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-5">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                <p className="text-xl font-serif" style={{ color: "var(--ragi)" }}>Your cart is empty</p>
                <p className="text-base" style={{ color: "var(--text-muted)" }}>Find a mix for your family to get started.</p>
                <Link href="/shop" className="btn-primary btn-lg rounded-xl" onClick={() => setOpen(false)}>
                  Shop all mixes
                </Link>
              </div>
            ) : (
              <ul className="py-2">
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.li
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 40, transition: { duration: 0.18 } }}
                      transition={SPRING}
                      className="flex gap-4 py-4"
                      style={{ borderBottom: "1px solid var(--border-light)" }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- cart images may be legacy upload paths outside next/image's allowed hosts */}
                      <img src={imageFor(item)} alt="" width={72} height={72} className="h-[72px] w-[72px] flex-shrink-0 rounded-xl object-cover" style={{ background: "var(--parchment)" }} />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p className="font-serif text-base leading-snug" style={{ color: "var(--ragi)" }}>{item.pName}</p>
                        {item.variantName && !item.pName?.includes(item.variantName) && (
                          <p className="text-sm" style={{ color: "var(--text-muted)" }}>{item.variantName}</p>
                        )}
                        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                          <div className="flex items-center rounded-xl" style={{ border: "1px solid var(--border)" }}>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantitiy - 1)}
                              aria-label={`Decrease quantity of ${item.pName}`}
                              className="grid h-11 w-11 min-h-0 place-items-center p-0 text-lg cursor-pointer"
                              style={{ color: "var(--ragi)" }}
                            >
                              −
                            </button>
                            <span className="tabular w-7 text-center text-base font-semibold" aria-live="polite">{item.quantitiy}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantitiy + 1)}
                              aria-label={`Increase quantity of ${item.pName}`}
                              className="grid h-11 w-11 min-h-0 place-items-center p-0 text-lg cursor-pointer"
                              style={{ color: "var(--ragi)" }}
                            >
                              +
                            </button>
                          </div>
                          <AnimatedPrice value={item.price * item.quantitiy} className="text-base font-semibold" />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="mt-1 h-auto min-h-11 self-start px-0 text-sm font-medium underline underline-offset-4 cursor-pointer"
                          style={{ color: "var(--text-muted)", letterSpacing: 0 }}
                        >
                          Remove<span className="sr-only"> {item.pName}</span>
                        </button>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>

          {items.length > 0 && (
            <footer className="px-5 pt-4" style={{ borderTop: "1px solid var(--border)", paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}>
              <div className="flex items-baseline justify-between">
                <span className="text-base" style={{ color: "var(--text-muted)" }}>Subtotal</span>
                <AnimatedPrice value={subtotal} className="text-xl font-semibold" />
              </div>
              <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>Delivery is calculated from your pincode at checkout.</p>
              <Link
                href="/cart"
                onClick={() => setOpen(false)}
                className="btn-primary btn-lg mt-4 flex w-full justify-center rounded-xl"
              >
                Checkout
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-2 h-11 w-full text-base font-medium cursor-pointer"
                style={{ color: "var(--ragi)", background: "transparent", letterSpacing: 0 }}
              >
                Continue shopping
              </button>
            </footer>
          )}
        </motion.div>
      )}
    </dialog>
  );
}
