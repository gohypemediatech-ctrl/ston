"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

interface ScrollWordsProps {
  text: string;
  className?: string;
  /** Indexes of words to render as accent (gold). */
  accentWords?: number[];
  accentClassName?: string;
  /** Base opacity of words not yet "lit". */
  dim?: number;
}

/**
 * Scroll-scrubbed text: words light up one by one as the block travels
 * through the viewport. Great for big editorial statements.
 */
export function ScrollWords({
  text,
  className,
  accentWords = [],
  accentClassName = "text-gold",
  dim = 0.14,
}: ScrollWordsProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.35"],
  });
  const words = text.split(" ");

  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => {
        const start = i / words.length;
        const end = start + 1 / words.length;
        return (
          <Word
            key={`${w}-${i}`}
            progress={scrollYProgress}
            range={[start, end]}
            dim={dim}
            className={accentWords.includes(i) ? accentClassName : ""}
          >
            {w}
          </Word>
        );
      })}
    </p>
  );
}

function Word({
  children,
  progress,
  range,
  dim,
  className,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  dim: number;
  className?: string;
}) {
  const opacity = useTransform(progress, range, [dim, 1]);
  const y = useTransform(progress, range, [8, 0]);
  return (
    <span aria-hidden="true" className="relative mr-[0.25em] inline-block">
      <motion.span style={{ opacity, y }} className={`inline-block ${className ?? ""}`}>
        {children}
      </motion.span>
    </span>
  );
}
