"use client";

import { MotionConfig } from "motion/react";

/**
 * Site-wide Motion settings. `reducedMotion="user"` makes every Motion
 * animation honour the OS "reduce motion" setting: transform animations are
 * skipped (elements jump to their end state) while opacity still fades, so
 * state changes stay visible without movement.
 */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
