/** Opens the global slide-out cart (components/cart/CartDrawer). Kept apart
 *  from lib/cart.ts so the cart storage module stays untouched. */
export const CART_DRAWER_EVENT = "cart_drawer_open";

export function openCartDrawer() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CART_DRAWER_EVENT));
}

/** Store rule (server shippingService): subtotal strictly above ₹500 gets
 *  ₹50 off the delivery charge. Mirror any change there. */
export const DELIVERY_DISCOUNT_THRESHOLD = 500;
export const DELIVERY_DISCOUNT_AMOUNT = 50;
