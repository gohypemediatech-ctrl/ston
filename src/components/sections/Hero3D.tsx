"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  motion,
  useMotionTemplate,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { EASE_EXPO, SPRING_SCROLL, SplitReveal, StonButton } from "@/components/fx";
import { useIntroDelay } from "@/components/IntroLoader";
import { MARBLES } from "@/components/three/marbleTexture";
import { BRAND } from "@/data/site";

const MarbleScene = dynamic(() => import("@/components/three/MarbleScene"), {
  ssr: false,
});

/** Time the intro loader needs before the hero copy starts revealing. */
const INTRO_MS = 2.05;

export function Hero3D() {
  const INTRO_DELAY = useIntroDelay(INTRO_MS);
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotionSafe();
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);

  // 0 → 1 across the pinned phase (section is 200vh, stage is 100vh sticky).
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, SPRING_SCROLL);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { rootMargin: "100px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Copy exits upward, blurs and recedes in depth as the camera dollies in.
  const copyY = useTransform(progress, [0, 0.6], [0, -140]);
  const copyScale = useTransform(progress, [0, 0.6], [1, 0.9]);
  const copyOpacity = useTransform(progress, [0, 0.45], [1, 0]);
  const copyBlurPx = useTransform(progress, [0, 0.5], [0, 12]);
  const copyFilter = useMotionTemplate`blur(${copyBlurPx}px)`;
  const copyRotateX = useTransform(progress, [0, 0.6], [0, 18]);

  // Background depth layers drift at different rates.
  const glowY = useTransform(progress, [0, 1], ["0%", "-18%"]);
  const glowScale = useTransform(progress, [0, 1], [1, 1.35]);
  const ringRotate = useTransform(progress, [0, 1], [0, 40]);
  const ringScale = useTransform(progress, [0, 1], [1, 1.6]);
  const ringOpacity = useTransform(progress, [0, 0.7], [0.5, 0]);

  const barOpacity = useTransform(progress, [0, 0.25], [1, 0]);

  // Caption that arrives once the slabs have gathered into the swatch fan.
  const fanOpacity = useTransform(progress, [0.55, 0.8], [0, 1]);
  const fanY = useTransform(progress, [0.55, 0.85], [40, 0]);

  const stones = MARBLES.map((m) => m.name);

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label="STON — natural stone, the way it deserves to be seen"
      className="relative h-[200vh] bg-ink text-cream"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* ── Far layer: warm plum + gold atmospheric glow ───────── */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={reduce ? undefined : { y: glowY, scale: glowScale }}
        >
          <div className="absolute left-1/2 top-[38%] h-[90vmax] w-[90vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(91,31,58,0.55)_0%,rgba(58,19,38,0.25)_35%,transparent_65%)]" />
          <div className="absolute left-[18%] top-[70%] h-[50vmax] w-[50vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(194,162,113,0.16)_0%,transparent_60%)]" />
          <div className="absolute right-[-10%] top-[10%] h-[55vmax] w-[55vmax] rounded-full bg-[radial-gradient(circle,rgba(215,156,177,0.12)_0%,transparent_60%)]" />
        </motion.div>

        {/* ── Mid layer: architectural rings echoing the logo "O" ─── */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[min(120vw,1100px)] w-[min(120vw,1100px)] -translate-x-1/2 -translate-y-1/2"
          style={reduce ? undefined : { rotate: ringRotate, scale: ringScale, opacity: ringOpacity }}
        >
          <svg viewBox="0 0 100 100" className="h-full w-full">
            <circle cx="50" cy="50" r="49.5" fill="none" stroke="rgba(243,238,231,0.07)" strokeWidth="0.12" />
            <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(194,162,113,0.14)" strokeWidth="0.1" strokeDasharray="0.4 1.2" />
            <path d="M84 22 A 41 41 0 1 1 50 9" fill="none" stroke="rgba(215,156,177,0.22)" strokeWidth="0.16" strokeLinecap="round" />
          </svg>
        </motion.div>

        {/* ── 3D layer: WebGL marble slabs ─────────────────────── */}
        <div
          className={`absolute inset-0 transition-opacity duration-[1600ms] ease-out ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        >
          <MarbleScene
            progress={progress}
            active={active}
            eventSource={sectionRef}
            reduced={reduce}
            onReady={() => setReady(true)}
          />
        </div>

        {/* Legibility veil behind the copy */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_46%_34%_at_50%_50%,rgba(14,13,12,0.62),rgba(14,13,12,0.18)_60%,transparent_80%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink to-transparent"
        />

        {/* ── Front layer: copy ─────────────────────────────────── */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-5 sm:px-8">
          <motion.div
            className="flex max-w-[1180px] flex-col items-center text-center"
            style={
              reduce
                ? undefined
                : {
                    y: copyY,
                    scale: copyScale,
                    opacity: copyOpacity,
                    filter: copyFilter,
                    rotateX: copyRotateX,
                    transformPerspective: 1200,
                  }
            }
          >
            <motion.p
              initial={{ opacity: 0, y: 14, letterSpacing: "0.6em" }}
              animate={{ opacity: 1, y: 0, letterSpacing: "0.32em" }}
              transition={{ duration: 1.4, delay: INTRO_DELAY - 0.2, ease: EASE_EXPO }}
              className="eyebrow flex items-center gap-4 text-gold-soft"
            >
              {BRAND.heroEyebrow}
            </motion.p>

            <SplitReveal
              as="h1"
              immediate
              text={BRAND.heroTitle}
              accentWords={[8]}
              delay={INTRO_DELAY}
              stagger={0.07}
              duration={1.4}
              className="mt-7 font-display text-[clamp(2.6rem,6.4vw,6rem)] font-light leading-[0.92] tracking-[-0.025em] text-cream text-balance"
            />

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: INTRO_DELAY + 0.75, ease: EASE_EXPO }}
              className="mt-8 max-w-[34rem] text-[15px] font-light leading-relaxed text-cream/65 sm:text-lg"
            >
              Explore verified marble and natural stone across vendors and
              prices, see it in your own space — then finalise in person.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: INTRO_DELAY + 0.95, ease: EASE_EXPO }}
              className="pointer-events-auto mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4"
            >
              <StonButton href="#collection" variant="cream" size="lg">
                {BRAND.heroCta}
              </StonButton>
              <StonButton href="#how" variant="ghost-cream" size="lg" icon={false}>
                How it works
              </StonButton>
            </motion.div>
          </motion.div>
        </div>

        {/* ── Bottom HUD ───────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: INTRO_DELAY + 1.3 }}
          style={reduce ? undefined : { opacity: barOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-0 pb-6 sm:pb-8"
        >
          <div className="site-container grid grid-cols-1 items-end gap-4 sm:grid-cols-3">
            <div className="hidden sm:block">
              <p className="eyebrow text-[10px] text-cream/40">Curate online</p>
              <p className="mt-2 font-display text-[15px] leading-snug text-cream/70">
                Finalise in person.
              </p>
            </div>

            <a
              href="#story"
              className="pointer-events-auto flex flex-col items-center gap-3"
              aria-label="Scroll to explore"
            >
              <span className="eyebrow text-[10px] text-cream/50">Scroll to explore</span>
              <span className="relative block h-12 w-px overflow-hidden bg-white/15">
                <span className="animate-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-gold" />
              </span>
            </a>

            {/* lg:pr — clears the fixed side rail's scroll cue */}
            <div className="hidden text-right sm:block lg:pr-10">
              <p className="eyebrow text-[10px] text-cream/40">{BRAND.tagline}</p>
              <p className="mt-2 text-[13px] font-light text-cream/70">
                13 hub cities · 420+ verified vendors
              </p>
            </div>
          </div>
        </motion.div>

        {/* ── Fan caption ──────────────────────────────────────── */}
        <motion.div
          aria-hidden={false}
          className="pointer-events-none absolute inset-x-0 top-[13%] flex flex-col items-center px-5 text-center sm:top-[11%]"
          style={reduce ? { opacity: 0 } : { opacity: fanOpacity, y: fanY }}
        >
          <p className="eyebrow flex items-center gap-4 text-gold-soft">
            From the collection
          </p>
          <p className="mt-5 font-display text-[clamp(1.85rem,3.3vw,3.25rem)] font-light leading-[0.95] tracking-[-0.02em] text-cream">
            Six stones. <span className="text-vein">Every lot inspected.</span>
          </p>
        </motion.div>

        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-[7%] flex flex-col items-center px-5 text-center"
          style={reduce ? { opacity: 0 } : { opacity: fanOpacity }}
        >
          <p className="max-w-[44rem] font-display text-[15px] leading-snug text-cream/70 sm:text-lg">
            {stones.join("  ·  ")}
          </p>
          <p className="eyebrow mt-3 text-[10px] text-cream/40">
            Hover a slab to meet the stone
          </p>
        </motion.div>
      </div>
    </section>
  );
}
