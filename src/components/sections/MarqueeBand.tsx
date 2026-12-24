"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
  type MotionValue,
} from "framer-motion";
import { Reveal, SPRING_SCROLL, SplitReveal, StonButton } from "@/components/fx";
import { BRAND, MARQUEE_WORDS } from "@/data/site";

type Tone = "plum" | "cream";
type WordStyle = "solid" | "accent" | "outline";

const WORD_STYLES: WordStyle[] = ["solid", "accent", "outline"];
/** How many times the phrase list repeats inside one half of the loop. */
const REPEAT = 3;

/** One half of the loop: MARQUEE_WORDS × REPEAT with alternating styles. */
const SEQUENCE = Array.from({ length: REPEAT }).flatMap((_, r) =>
  MARQUEE_WORDS.map((word, w) => {
    const i = r * MARQUEE_WORDS.length + w;
    return { key: `${r}-${w}`, word, style: WORD_STYLES[i % WORD_STYLES.length] };
  })
);

const LINE = MARQUEE_WORDS.map((w) => `${w}.`).join(" ");

export function MarqueeBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = Boolean(useReducedMotion());
  const active = useInView(sectionRef, { margin: "200px 0px 200px 0px" });

  // Scroll velocity → speed boost + direction.
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(velocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(
    smoothVelocity,
    [-1000, 0, 1000],
    [-4, 0, 4],
    { clamp: false }
  );

  // Section scroll → the X scissors open and the bands drift in depth.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const sp = useSpring(scrollYProgress, SPRING_SCROLL);
  const rotA = useTransform(sp, [0, 1], [-6, -3]);
  const rotB = useTransform(sp, [0, 1], [5.5, 2.5]);
  const rotXA = useTransform(sp, [0, 1], [-5, 5]);
  const rotXB = useTransform(sp, [0, 1], [14, 5]);
  const yA = useTransform(sp, [0, 1], [50, -50]);
  const yB = useTransform(sp, [0, 1], [-36, 36]);
  const glowScale = useTransform(sp, [0, 0.5, 1], [0.8, 1.1, 0.9]);

  return (
    <section
      ref={sectionRef}
      id="marquee"
      className="relative overflow-hidden bg-ink py-24 text-cream sm:py-28"
    >
      {/* Depth glow behind the crossing */}
      <motion.div
        aria-hidden="true"
        style={reduce ? undefined : { scale: glowScale }}
        className="pointer-events-none absolute left-1/2 top-[38%] h-[46rem] w-[min(110vw,80rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(91,31,58,0.55),rgba(58,19,38,0.25)_45%,transparent_75%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
      />

      {/* The crossed bands */}
      <div
        aria-hidden="true"
        className="relative h-[clamp(14rem,32vw,30rem)]"
      >
        {/* Back band — cream, tilted back in 3D */}
        <div className="absolute left-1/2 top-1/2 mt-[2.2vw] w-[140vw] -translate-x-1/2 -translate-y-1/2 rotate-3 sm:rotate-0">
          <motion.div
            style={
              reduce
                ? { rotate: 3, rotateX: 8, transformPerspective: 1400 }
                : { rotate: rotB, rotateX: rotXB, y: yB, transformPerspective: 1400 }
            }
            className="will-change-transform"
          >
            <Band
              tone="cream"
              baseVelocity={1.1}
              velocityFactor={velocityFactor}
              active={active && !reduce}
            />
          </motion.div>
        </div>

        {/* Front band — plum, closest to camera */}
        <div className="absolute left-1/2 top-1/2 z-10 -mt-[2.2vw] w-[140vw] -translate-x-1/2 -translate-y-1/2 -rotate-3 sm:rotate-0">
          <motion.div
            style={
              reduce
                ? { rotate: -4 }
                : { rotate: rotA, rotateX: rotXA, y: yA, transformPerspective: 1400 }
            }
            className="will-change-transform"
          >
            <Band
              tone="plum"
              baseVelocity={-1.3}
              velocityFactor={velocityFactor}
              active={active && !reduce}
            />
          </motion.div>
        </div>
      </div>

      {/* Closing line + CTAs */}
      <div className="site-container relative mt-14 flex flex-col gap-10 sm:mt-16 lg:mt-20 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Reveal className="flex items-center gap-4 text-cream/60">
            <span className="eyebrow">{BRAND.tagline}</span>
          </Reveal>
          <SplitReveal
            as="h2"
            text={LINE}
            accentWords={[2, 3, 4]}
            className="mt-5 font-display text-[clamp(2.25rem,4vw,3.75rem)] font-light leading-[1] tracking-[-0.02em] text-cream"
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

interface BandProps {
  tone: Tone;
  /** Base drift in % of the track per second (sign = direction). */
  baseVelocity: number;
  velocityFactor: MotionValue<number>;
  active: boolean;
}

/** A single seamless band. x wraps between -50% and 0% of the doubled track. */
function Band({ tone, baseVelocity, velocityFactor, active }: BandProps) {
  const baseX = useMotionValue(baseVelocity < 0 ? 0 : -25);
  const direction = useRef(1);
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (!active) return;
    const vf = velocityFactor.get();
    if (vf < -0.02) direction.current = -1;
    else if (vf > 0.02) direction.current = 1;
    const dt = Math.min(delta, 64) / 1000;
    const moveBy = direction.current * baseVelocity * dt * (1 + Math.abs(vf));
    baseX.set(baseX.get() + moveBy);
  });

  const surface =
    tone === "plum"
      ? "bg-[linear-gradient(180deg,#6a2546_0%,#5b1f3a_45%,#45172d_100%)] text-cream shadow-[0_40px_80px_-30px_rgba(0,0,0,0.85)] border-y border-gold/25"
      : "bg-[linear-gradient(180deg,#ffffff_0%,#ffffff_55%,#e9e2d8_100%)] text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)] border-y border-ink/10";

  return (
    <div className={`relative overflow-hidden py-[clamp(0.4rem,1vw,1rem)] ${surface}`}>
      {/* Polished-stone sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,transparent_20%,rgba(255,255,255,0.08)_45%,transparent_60%)]"
      />
      <motion.div
        className="flex w-max whitespace-nowrap will-change-transform"
        style={{ x }}
      >
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {SEQUENCE.map((item) => (
              <span key={`${half}-${item.key}`} className="flex items-center">
                <span
                  className={`font-display text-[clamp(3rem,7vw,7rem)] font-light leading-[1.05] tracking-[-0.02em] ${wordClass(
                    item.style,
                    tone
                  )}`}
                  style={
                    item.style === "outline"
                      ? {
                          WebkitTextStrokeWidth: "1.4px",
                          ...(tone === "cream"
                            ? { WebkitTextStrokeColor: "rgba(14,13,12,0.55)" }
                            : null),
                        }
                      : undefined
                  }
                >
                  {item.word}
                </span>
                <span
                  className={`mx-[0.6em] text-[clamp(1.1rem,2.4vw,2.4rem)] ${
                    tone === "plum" ? "text-gold-soft" : "text-gold"
                  }`}
                >
                  ✦
                </span>
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

function wordClass(style: WordStyle, tone: Tone) {
  if (style === "accent") {
    return tone === "plum" ? "text-gold-soft" : "text-plum";
  }
  if (style === "outline") {
    return tone === "plum"
      ? "text-outline-cream"
      : "text-outline-ink";
  }
  return "";
}
