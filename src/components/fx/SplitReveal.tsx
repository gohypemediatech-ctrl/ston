"use client";

import { motion } from "framer-motion";
import { EASE_EXPO } from "./ease";
import { useReducedMotionSafe } from "./useReducedMotionSafe";

type Tag = "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";

interface SplitRevealProps {
  text: string;
  as?: Tag;
  id?: string;
  className?: string;
  /** Class applied to each word wrapper (e.g. accent colour). */
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  /** Indexes of words to render with `accentClassName` (e.g. gold accent). */
  accentWords?: number[];
  accentClassName?: string;
  once?: boolean;
  /** Animate immediately on mount instead of when scrolled into view. */
  immediate?: boolean;
}

/**
 * Masked word-by-word reveal. Each word rises from behind a clip mask with a
 * slight 3D rotation. Accessible: full text is exposed via aria-label.
 */
export function SplitReveal({
  text,
  as = "h2",
  id,
  className,
  wordClassName,
  delay = 0,
  stagger = 0.06,
  duration = 1.2,
  accentWords = [],
  accentClassName = "text-vein",
  once = true,
  immediate = false,
}: SplitRevealProps) {
  // False until hydrated, so the server and first client render agree.
  const reduce = useReducedMotionSafe();
  const Comp = motion[as];
  const words = text.split(" ");

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };

  const word = {
    hidden: reduce
      ? { opacity: 0 }
      : { y: "110%", rotateX: -60, opacity: 0 },
    show: {
      y: "0%",
      rotateX: 0,
      opacity: 1,
      transition: { duration, ease: EASE_EXPO },
    },
  };

  const viewProps = immediate
    ? { animate: "show" as const }
    : {
        whileInView: "show" as const,
        viewport: { once, amount: 0.4 },
      };

  return (
    <Comp
      id={id}
      aria-label={text}
      className={className}
      variants={container}
      initial="hidden"
      {...viewProps}
    >
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          aria-hidden="true"
          className="-mb-[0.1em] inline-block overflow-hidden pb-[0.22em] align-bottom"
          style={{ perspective: 800 }}
        >
          <motion.span
            variants={word}
            className={`inline-block origin-bottom will-change-transform ${
              wordClassName ?? ""
            } ${accentWords.includes(i) ? accentClassName : ""}`}
          >
            {w}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </Comp>
  );
}
