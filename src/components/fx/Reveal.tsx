"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { EASE_EXPO } from "./ease";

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

/** Fades + rises children into view. Optional 3D tilt. */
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
  const reduce = useReducedMotion();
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
      whileInView={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
      viewport={{ once, amount: 0.25 }}
      transition={{ duration, delay, ease: EASE_EXPO }}
      style={tilt ? { transformPerspective: 1000, transformOrigin: "50% 100%" } : undefined}
    >
      {children}
    </Comp>
  );
}
