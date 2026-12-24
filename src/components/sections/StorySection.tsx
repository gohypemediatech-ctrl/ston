"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import {
  Counter,
  Parallax,
  ParallaxImage,
  Reveal,
  SPRING_SCROLL,
  ScrollWords,
  SplitReveal,
  StonButton,
} from "@/components/fx";
import { BRAND, HEADLINE_STATS, STORY } from "@/data/site";

const CONTAINER = "site-container";

/** Deeper gold for accents on cream — keeps the vein feel but stays legible. */
const CREAM_ACCENT =
  "bg-gradient-to-r from-[#b8945f] via-[#8a6a40] to-[#b38f5b] bg-clip-text pr-[0.06em] pb-[0.24em] -mb-[0.24em] text-transparent";

/** Three promises lifted straight from the story copy. */
const PILLARS = [
  { no: "01", label: "A verified sourcing network" },
  { no: "02", label: "Honest pricing you can check" },
  { no: "03", label: "A showroom that comes to you" },
];

export function StorySection() {
  return (
    <section
      id="story"
      className="relative z-10 overflow-x-clip rounded-t-[28px] bg-white text-ink sm:rounded-t-[44px]"
    >
      <Statement />
      <StoryBody />
      <VideoWindow />
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   A · Statement
   ───────────────────────────────────────────────────────────── */

function Statement() {
  return (
    <div className={`${CONTAINER} relative pt-28 sm:pt-36 lg:pt-48`}>
      <Reveal className="flex items-center gap-4">
        <span className="eyebrow text-ink/60">{STORY.eyebrow}</span>
        <span className="eyebrow hidden text-ink/40 sm:inline">
          {BRAND.tagline}
        </span>
      </Reveal>

      <div className="relative mt-12 grid grid-cols-12 gap-x-6 sm:mt-16 lg:mt-20">
        <ScrollWords
          text={BRAND.intro}
          accentWords={[4, 5]}
          accentClassName={CREAM_ACCENT}
          dim={0.12}
          className="col-span-12 text-balance font-display text-[clamp(2.1rem,3.95vw,3.95rem)] font-light leading-[1.04] tracking-[-0.02em] text-ink lg:col-span-10"
        />
        <div className="pointer-events-none absolute -bottom-6 right-0 hidden lg:block">
          <StoryBadge />
        </div>
      </div>
    </div>
  );
}

/** Slowly turning circular seal — rotation is tied to scroll. */
function StoryBadge() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rotate = useTransform(scrollYProgress, [0, 1], [-40, 220]);

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      style={reduce ? undefined : { rotate }}
      className="relative h-36 w-36 xl:h-40 xl:w-40"
    >
      <svg viewBox="0 0 200 200" className="h-full w-full">
        <defs>
          <path
            id="story-badge-ring"
            d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"
          />
        </defs>
        <circle
          cx="100"
          cy="100"
          r="97"
          fill="none"
          stroke="rgba(14,13,12,0.12)"
          strokeWidth="1"
        />
        <circle
          cx="100"
          cy="100"
          r="58"
          fill="none"
          stroke="rgba(194,162,113,0.6)"
          strokeWidth="1"
        />
        <text
          fill="rgba(14,13,12,0.62)"
          style={{
            fontFamily: "var(--font-jost)",
            fontSize: 11.5,
            fontWeight: 500,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
          }}
        >
          <textPath
            href="#story-badge-ring"
            textLength={486}
            lengthAdjust="spacing"
          >
            {`${BRAND.heroEyebrow} ✦ ${BRAND.tagline} ✦`}
          </textPath>
        </text>
        <text
          x="100"
          y="114"
          textAnchor="middle"
          fill="#a8875a"
          style={{
            fontFamily: "var(--font-cormorant)",
            fontSize: 44,
            fontWeight: 300,
          }}
        >
          S
        </text>
      </svg>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────
   B · Layered depth collage + copy
   ───────────────────────────────────────────────────────────── */

function StoryBody() {
  return (
    <div
      className={`${CONTAINER} grid grid-cols-12 gap-x-6 gap-y-20 pb-8 pt-24 sm:pb-12 sm:pt-32 lg:items-center lg:pb-10 lg:pt-36`}
    >
      <div className="order-2 col-span-12 lg:order-1 lg:col-span-7">
        <StoryCollage />
      </div>

      <div className="order-1 col-span-12 lg:order-2 lg:col-span-5 lg:col-start-8 lg:pl-8 xl:pl-14">
        <Reveal className="flex items-center gap-4 text-ink/55">
          <span className="font-display text-lg text-[#a8875a]">
            (01)
          </span>
          <span className="eyebrow">Why STON</span>
        </Reveal>

        <SplitReveal
          as="h2"
          text={STORY.title}
          accentWords={[7]}
          accentClassName={CREAM_ACCENT}
          className="mt-7 font-display text-[clamp(2.2rem,3.15vw,3.3rem)] font-light leading-[0.98] tracking-[-0.02em] text-ink"
        />

        <div className="mt-9 max-w-[34rem] space-y-5">
          {STORY.body.map((p, i) => (
            <Reveal key={p} delay={0.12 + i * 0.1} y={28}>
              <p className="text-base font-light leading-relaxed text-ink/65 sm:text-[17px]">
                {p}
              </p>
            </Reveal>
          ))}
        </div>

        <ul className="mt-10 max-w-[34rem] border-t border-ink/10">
          {PILLARS.map((pillar, i) => (
            <Reveal
              as="li"
              key={pillar.no}
              delay={0.2 + i * 0.08}
              y={18}
              className="group flex items-baseline gap-6 border-b border-ink/10 py-4"
            >
              <span className="font-display text-lg text-[#a8875a]">
                {pillar.no}
              </span>
              <span className="text-[15px] tracking-[0.01em] text-ink/80 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2">
                {pillar.label}
              </span>
            </Reveal>
          ))}
        </ul>

        <Reveal delay={0.35} className="mt-11">
          <StonButton href="#collection" variant="ink" size="lg">
            {BRAND.heroCta}
          </StonButton>
        </Reveal>
      </div>
    </div>
  );
}

interface DepthFrameProps {
  src: string;
  alt: string;
  caption: string;
  /** Position + size of the frame inside the collage (absolute). */
  className: string;
  imgClassName?: string;
  speed: number;
  frameSpeed: number;
  rotateY: number;
  rotate?: number;
  /** Which corner the hairline frame offsets toward. */
  frameOffset: "tl" | "br" | "bl";
  captionSide?: "bottom" | "right";
  sizes: string;
  z: number;
}

const FRAME_OFFSETS: Record<DepthFrameProps["frameOffset"], string> = {
  tl: "-left-4 -top-4 sm:-left-6 sm:-top-6",
  br: "-bottom-4 -right-4 sm:-bottom-6 sm:-right-6",
  bl: "-bottom-4 -left-4 sm:-bottom-6 sm:-left-6",
};

/** One photograph at its own depth, with a gold hairline frame drifting behind. */
function DepthFrame({
  src,
  alt,
  caption,
  className,
  imgClassName,
  speed,
  frameSpeed,
  rotateY,
  rotate = 0,
  frameOffset,
  captionSide = "bottom",
  sizes,
  z,
}: DepthFrameProps) {
  return (
    <div className={`absolute ${className}`} style={{ zIndex: z }}>
      <Parallax
        speed={frameSpeed}
        className="pointer-events-none absolute inset-0"
      >
        <div
          aria-hidden="true"
          className={`absolute h-full w-full rounded-[4px] border border-gold/60 ${FRAME_OFFSETS[frameOffset]}`}
        />
      </Parallax>

      <Parallax
        speed={speed}
        rotateY={rotateY}
        rotate={rotate}
        className="relative h-full w-full"
      >
        <ParallaxImage
          src={src}
          alt={alt}
          sizes={sizes}
          strength={0.12}
          imgClassName={imgClassName}
          className="h-full w-full rounded-[4px] shadow-[0_50px_90px_-40px_rgba(14,13,12,0.55),0_18px_30px_-18px_rgba(14,13,12,0.35)]"
        />
        <p
          className={`eyebrow absolute flex items-center gap-3 whitespace-nowrap text-[10px] text-ink/50 sm:text-[11px] ${
            captionSide === "bottom"
              ? "-bottom-8 left-0"
              : "-right-7 top-0 [writing-mode:vertical-rl] sm:-right-8"
          }`}
        >
          {caption}
        </p>
      </Parallax>
    </div>
  );
}

/** Hand-drawn gold "vein" that draws itself across the collage on scroll. */
function VeinLines({ progress }: { progress: MotionValue<number> }) {
  const reduce = useReducedMotionSafe();
  const branchA = useTransform(progress, [0.25, 0.85], [0, 1]);
  const branchB = useTransform(progress, [0.5, 1], [0, 1]);
  const full = useMotionValue(1);
  const draw = reduce ? full : progress;
  const drawA = reduce ? full : branchA;
  const drawB = reduce ? full : branchB;

  const main =
    "M-2,10 C8,16 14,4 24,12 C34,20 30,32 40,38 C50,44 58,36 66,46 C74,56 70,70 80,78 C88,84 94,82 102,92";
  const a = "M40,38 C44,50 36,58 42,68 C46,76 44,86 50,100";
  const b = "M66,46 C72,42 78,46 84,38 C88,33 94,34 102,28";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible [filter:drop-shadow(0_0_6px_rgba(194,162,113,0.55))]"
    >
      <motion.path
        d={main}
        fill="none"
        stroke="#c2a271"
        strokeWidth={0.32}
        strokeLinecap="round"
        style={{ pathLength: draw }}
      />
      <motion.path
        d={main}
        fill="none"
        stroke="#fbf8f3"
        strokeOpacity={0.7}
        strokeWidth={0.1}
        strokeLinecap="round"
        style={{ pathLength: draw }}
      />
      <motion.path
        d={a}
        fill="none"
        stroke="#c2a271"
        strokeWidth={0.2}
        strokeLinecap="round"
        style={{ pathLength: drawA }}
      />
      <motion.path
        d={b}
        fill="none"
        stroke="#c2a271"
        strokeWidth={0.16}
        strokeLinecap="round"
        style={{ pathLength: drawB }}
      />
    </svg>
  );
}

function StoryCollage() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.3"],
  });
  const draw = useSpring(scrollYProgress, SPRING_SCROLL);

  return (
    <div
      ref={ref}
      className="relative aspect-[6/7] w-full sm:aspect-[10/9]"
    >
      {/* Far backdrop: soft stone wash */}
      <Parallax
        speed={-0.25}
        className="pointer-events-none absolute -left-[6%] top-[8%] h-[70%] w-[60%]"
      >
        <div
          aria-hidden="true"
          className="h-full w-full rounded-full bg-[radial-gradient(closest-side,rgba(194,162,113,0.22),rgba(230,221,208,0.35)_55%,transparent)] blur-2xl"
        />
      </Parallax>

      {/* Back layer — the stone yard corridor (portrait crop for depth) */}
      <DepthFrame
        src={STORY.images.yard}
        alt={STORY.imageAlts.yard}
        caption="02 — Verified yard"
        className="right-0 top-0 h-[64%] w-[56%]"
        imgClassName="object-[50%_50%]"
        speed={-0.15}
        frameSpeed={-0.06}
        rotateY={-7}
        frameOffset="tl"
        captionSide="right"
        sizes="(min-width: 1024px) 30vw, 60vw"
        z={1}
      />

      {/* Mid layer — the gallery / reserved slab */}
      <DepthFrame
        src={STORY.images.primary}
        alt={STORY.imageAlts.primary}
        caption="01 — The gallery"
        className="left-0 top-[27%] h-[44%] w-[60%]"
        imgClassName="object-[72%_50%]"
        speed={0.1}
        frameSpeed={0.02}
        rotateY={6}
        frameOffset="bl"
        sizes="(min-width: 1024px) 32vw, 64vw"
        z={2}
      />

      {/* Front layer — the expert, closest to camera */}
      <DepthFrame
        src={STORY.images.expert}
        alt={STORY.imageAlts.expert}
        caption="03 — Expert guidance"
        className="bottom-[4%] right-[6%] h-[34%] w-[46%]"
        imgClassName="object-[42%_40%]"
        speed={0.3}
        frameSpeed={0.18}
        rotateY={9}
        rotate={1.5}
        frameOffset="br"
        sizes="(min-width: 1024px) 26vw, 50vw"
        z={3}
      />

      <VeinLines progress={draw} />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   C · Signature moment — the video window expands to full-bleed
   ───────────────────────────────────────────────────────────── */

type Stat = (typeof HEADLINE_STATS)[number];

/** "Sourced across continents." / "Delivered across India." */
const [TAGLINE_A, TAGLINE_B] = (() => {
  const parts = BRAND.footerTagline.split(". ");
  return [`${parts[0]}.`, parts.slice(1).join(". ")];
})();
/** First sentence of the second story paragraph. */
const OVERLAY_NOTE = `${STORY.body[1].split(". ")[0]}.`;

function VideoWindow() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotionSafe();
  const [statsOn, setStatsOn] = useState(false);

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start start", "end end"],
  });
  const p = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.35,
  });

  // Window geometry: k = 1 → small centred window, k = 0 → full-bleed.
  const k = useTransform(p, [0.04, 0.56], [1, 0]);
  const radius = useTransform(p, [0.04, 0.56], [28, 0]);
  const clipPath = useMotionTemplate`inset(calc((50% - var(--wh) / 2) * ${k}) calc((50% - var(--ww) / 2) * ${k}) round ${radius}px)`;
  // The footage starts scaled down (whole staircase visible in the little
  // window) and grows with it — the camera "pulls back" as you step inside.
  const videoTransform = useMotionTemplate`scale(calc(1 + (var(--s0) - 1) * ${k}))`;

  // Background cream → ink.
  const inkOpacity = useTransform(p, [0.26, 0.5], [0, 1]);
  const wordsColor = useTransform(p, [0.24, 0.42], ["#0e0d0c", "#f3eee7"]);

  // Giant words slide outward and dissolve (tucked behind the window).
  const leftX = useTransform(p, [0.02, 0.5], ["0vw", "-38vw"]);
  const rightX = useTransform(p, [0.02, 0.5], ["0vw", "38vw"]);
  const leftY = useTransform(p, [0.02, 0.5], ["0vh", "-10vh"]);
  const rightY = useTransform(p, [0.02, 0.5], ["0vh", "10vh"]);
  const wordsOpacity = useTransform(p, [0.12, 0.44], [1, 0]);
  const wordsBlurPx = useTransform(p, [0.12, 0.44], [0, 12]);
  const wordsFilter = useMotionTemplate`blur(${wordsBlurPx}px)`;

  // Viewfinder ticks fade as soon as the move begins.
  const ticksOpacity = useTransform(p, [0, 0.1], [1, 0]);

  // Overlay with stats rises once the window is full-bleed.
  const shadeOpacity = useTransform(p, [0.46, 0.66], [0, 1]);
  const overlayOpacity = useTransform(p, [0.56, 0.7], [0, 1]);
  const overlayY = useTransform(p, [0.56, 0.74], [70, 0]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (v > 0.58) setStatsOn(true);
  });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (reduce) video.pause();
  }, [reduce]);

  const showStats = statsOn || Boolean(reduce);

  return (
    <div
      ref={wrapRef}
      id="story-film"
      className={reduce ? "relative" : "relative h-[260vh]"}
    >
      <div
        className={`${
          reduce ? "relative" : "sticky top-0"
        } h-screen overflow-hidden bg-white [--s0:0.85] [--wh:104vw] [--ww:80vw] sm:[--s0:0.7] sm:[--wh:42vw] sm:[--ww:62vw] lg:[--s0:0.6] lg:[--wh:22vw] lg:[--ww:34vw]`}
      >
        {/* Ink wash that takes over the cream */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 bg-ink"
          style={{ opacity: reduce ? 1 : inkOpacity }}
        />

        {/* Giant words — sit behind the window, which swallows them as it grows */}
        {!reduce && (
          <motion.div
            aria-hidden="true"
            style={{ color: wordsColor }}
            className="pointer-events-none absolute inset-0 font-display font-light leading-[0.88] tracking-[-0.03em]"
          >
            <motion.p
              style={{
                x: leftX,
                y: leftY,
                opacity: wordsOpacity,
                filter: wordsFilter,
              }}
              className="absolute bottom-[calc(50%_+_var(--wh)/2_-_0.2em)] left-[5vw] whitespace-nowrap text-[clamp(2.9rem,12vw,10rem)] lg:left-[6vw] lg:text-[clamp(3rem,9vw,10rem)]"
            >
              Curate online.
            </motion.p>
            <motion.p
              style={{
                x: rightX,
                y: rightY,
                opacity: wordsOpacity,
                filter: wordsFilter,
              }}
              className="absolute right-[5vw] top-[calc(50%_+_var(--wh)/2_-_0.2em)] max-w-[90vw] text-right text-[clamp(2.9rem,12vw,10rem)] lg:right-[6vw] lg:whitespace-nowrap lg:text-[clamp(3rem,9vw,10rem)]"
            >
              Finalise in person.
            </motion.p>
          </motion.div>
        )}

        {/* The window */}
        <motion.div
          className="absolute inset-0 overflow-hidden will-change-[clip-path]"
          style={reduce ? undefined : { clipPath }}
        >
          <motion.div
            className="absolute inset-0 bg-ink"
            style={reduce ? undefined : { transform: videoTransform }}
          >
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src="/videos/hero-marble.mp4"
              poster="/images/banner-stairs.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
            />
          </motion.div>
          {/* Legibility shade */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_top,rgba(14,13,12,0.94)_0%,rgba(14,13,12,0.6)_36%,rgba(14,13,12,0.1)_68%,rgba(14,13,12,0.4)_100%)]"
            style={{ opacity: reduce ? 1 : shadeOpacity }}
          />
        </motion.div>

        {/* Viewfinder corner ticks around the small window */}
        {!reduce && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: ticksOpacity }}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[calc(var(--wh)_+_36px)] w-[calc(var(--ww)_+_36px)] -translate-x-1/2 -translate-y-1/2"
          >
            <span className="absolute left-0 top-0 h-5 w-5 border-l border-t border-gold" />
            <span className="absolute right-0 top-0 h-5 w-5 border-r border-t border-gold" />
            <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-gold" />
            <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-gold" />
          </motion.div>
        )}

        {/* Bottom overlay: tagline + headline stats */}
        <motion.div
          className="absolute inset-x-0 bottom-0 z-20 pb-8 sm:pb-12 lg:pb-14"
          style={reduce ? undefined : { opacity: overlayOpacity, y: overlayY }}
        >
          <div className={CONTAINER}>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="flex items-center gap-4 text-cream/70">
                  <span className="eyebrow">{BRAND.tagline}</span>
                </p>
                <p className="mt-4 max-w-[16ch] font-display text-[clamp(1.8rem,3vw,3.05rem)] font-light leading-[0.98] tracking-[-0.02em] text-cream">
                  {TAGLINE_A}{" "}
                  <span className="text-vein">{TAGLINE_B}</span>
                </p>
              </div>
              <p className="max-w-[22rem] text-[15px] font-light leading-relaxed text-cream/60 lg:pb-2 lg:text-right">
                {OVERLAY_NOTE}
              </p>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-9 lg:grid-cols-4 lg:gap-4">
              {HEADLINE_STATS.map((stat, i) => (
                <StatPanel
                  key={stat.label}
                  stat={stat}
                  index={i}
                  progress={p}
                  on={showStats}
                  reduce={Boolean(reduce)}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function StatPanel({
  stat,
  index,
  progress,
  on,
  reduce,
}: {
  stat: Stat;
  index: number;
  progress: MotionValue<number>;
  on: boolean;
  reduce: boolean;
}) {
  const start = 0.58 + index * 0.035;
  const y = useTransform(progress, [start, start + 0.12], [46, 0]);
  const rotateX = useTransform(progress, [start, start + 0.12], [24, 0]);
  const opacity = useTransform(progress, [start, start + 0.1], [0, 1]);
  const decimals = stat.decimals ?? 0;

  return (
    <motion.div
      style={
        reduce
          ? undefined
          : { y, rotateX, opacity, transformPerspective: 900 }
      }
      className="glass-dark relative overflow-hidden rounded-2xl px-4 py-4 sm:px-6 sm:py-5 lg:px-7 lg:py-6"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
      />
      <p className="font-display text-[clamp(1.8rem,2.9vw,2.9rem)] font-light leading-none text-cream [&_span]:[font-variant-numeric:lining-nums_proportional-nums]">
        {on ? (
          <Counter
            value={stat.value}
            decimals={decimals}
            suffix={stat.suffix}
            duration={2.2}
          />
        ) : (
          <span className="tabular-nums">
            {(0).toFixed(decimals)}
            {stat.suffix}
          </span>
        )}
      </p>
      <p className="eyebrow mt-3 text-[10px] text-cream/60 sm:text-[11px]">
        {stat.label}
      </p>
    </motion.div>
  );
}
