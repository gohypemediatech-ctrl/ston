"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/**
 * 2px gold reading line at the very top + a slim vertical "scroll %" rail on
 * the right edge (xl+). Both are decorative.
 */
export function ScrollProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.3,
    restDelta: 0.0005,
  });
  const progress = reduce ? scrollYProgress : smooth;
  const percent = useTransform(progress, (v) =>
    String(Math.min(100, Math.max(0, Math.round(v * 100)))).padStart(2, "0")
  );
  const railOpacity = useTransform(scrollYProgress, [0, 0.025, 0.985, 1], [0, 1, 1, 0.6]);

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-gold/60 via-gold to-gold-soft shadow-[0_0_12px_rgba(194,162,113,0.55)]"
        style={{ scaleX: progress }}
      />

      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed right-7 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-4 text-cream mix-blend-difference xl:flex"
        style={{ opacity: railOpacity }}
      >
        <span className="flex items-baseline gap-0.5 font-sans text-[11px] font-medium tabular-nums tracking-[0.14em]">
          <motion.span>{percent}</motion.span>
          <span className="opacity-60">%</span>
        </span>
        <span className="relative block h-28 w-px overflow-hidden bg-white/25">
          <motion.span
            className="absolute inset-0 block origin-top bg-white"
            style={{ scaleY: progress }}
          />
        </span>
        <span className="text-[11px] font-medium uppercase tracking-[0.34em] opacity-70 [writing-mode:vertical-rl]">
          Scroll
        </span>
      </motion.div>
    </>
  );
}
