"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { Reveal, SPRING_SCROLL, SplitReveal, StonButton } from "@/components/fx";
import { BRAND, MARQUEE_WORDS } from "@/data/site";

const LINE = MARQUEE_WORDS.map((w) => `${w}.`).join(" ");

/**
 * Brand line + CTAs between the shop and "How it works".
 * (The crossed scrolling ribbons that used to sit here were removed.)
 */
export function MarqueeBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotionSafe();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const sp = useSpring(scrollYProgress, SPRING_SCROLL);
  const glowScale = useTransform(sp, [0, 0.5, 1], [0.8, 1.1, 0.9]);

  return (
    <section
      ref={sectionRef}
      id="marquee"
      className="relative overflow-hidden bg-ink py-24 text-cream sm:py-32 lg:py-36"
    >
      {/* Depth glow */}
      <motion.div
        aria-hidden="true"
        style={reduce ? undefined : { scale: glowScale }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[40rem] w-[min(110vw,80rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(91,31,58,0.5),rgba(58,19,38,0.22)_45%,transparent_75%)] blur-2xl"
      />

      {/* Closing line + CTAs */}
      <div className="site-container relative flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Reveal className="flex items-center gap-4 text-cream/60">
            <span className="eyebrow">{BRAND.tagline}</span>
          </Reveal>
          <SplitReveal
            as="h2"
            text={LINE}
            accentWords={[2, 3, 4]}
            className="mt-5 font-display text-[clamp(2.05rem,3.3vw,3.25rem)] font-light leading-[1] tracking-[-0.02em] text-cream"
          />
        </div>
        <Reveal delay={0.15} className="flex flex-wrap items-center gap-3 sm:gap-4">
          <StonButton href="#collection" variant="cream" size="lg">
            Browse the gallery
          </StonButton>
          <StonButton href="#shop" variant="ghost-cream" size="lg">
            Shop new arrivals
          </StonButton>
        </Reveal>
      </div>
    </section>
  );
}
