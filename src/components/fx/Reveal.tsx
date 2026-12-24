"use client";

import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { EASE_EXPO } from "./ease";
import { useReducedMotionSafe } from "./useReducedMotionSafe";

const VISIBLE = { opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" };

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Vertical travel in px (default 40). */
  y?: number;
  /** Start slightly tilted back in 3D (rotateX) for a "rising slab" feel. */
  tilt?: boolean;
  duration?: number;
  once?: boolean;
  as?: "div" | "li" | "span" | "p" | "article";
}

/**
 * Fades + rises children into view. Optional 3D tilt. If keyboard focus lands
 * inside before it has scrolled in, it shows at once.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 40,
  tilt = false,
  duration = 1.1,
  once = true,
  as = "div",
}: RevealProps) {
  // False until hydrated, so the server and first client render agree.
  const reduce = useReducedMotionSafe();
  const [focused, setFocused] = useState(false);
  const Comp = motion[as];

  return (
    <Comp
      className={className}
      initial={
        reduce
          ? { opacity: 0 }
          : {
              opacity: 0,
              y,
              rotateX: tilt ? 18 : 0,
              filter: "blur(6px)",
            }
      }
      animate={focused ? VISIBLE : undefined}
      whileInView={VISIBLE}
      viewport={{ once, amount: 0.25 }}
      onFocusCapture={focused ? undefined : () => setFocused(true)}
      transition={focused ? { duration: 0.3, ease: EASE_EXPO } : { duration, delay, ease: EASE_EXPO }}
      style={tilt ? { transformPerspective: 1000, transformOrigin: "50% 100%" } : undefined}
    >
      {children}
    </Comp>
  );
}
