"use client";

import {
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { toast } from "sonner";
import {
  Counter,
  EASE_EXPO,
  Parallax,
  ParallaxImage,
  Reveal,
  SPRING_SCROLL,
  SPRING_TILT,
  SplitReveal,
  StonButton,
} from "@/components/fx";
import { HEADLINE_STATS, VENDORS } from "@/data/site";

/* ───────────────────────── helpers ───────────────────────── */

const COMPACT_QUERY = "(max-width: 767px)";
function subscribeCompact(onChange: () => void) {
  const mq = window.matchMedia(COMPACT_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
/** True below the md breakpoint (phones). Server snapshot = desktop. */
function useCompact() {
  return useSyncExternalStore(
    subscribeCompact,
    () => window.matchMedia(COMPACT_QUERY).matches,
    () => false
  );
}

const statOf = (label: string) => VENDORS.stats.find((s) => s.label === label);
const VENDOR_COUNT = statOf("Verified vendors") ?? VENDORS.stats[1];
const RESPONSE = statOf("Avg. enquiry response") ?? VENDORS.stats[2];
const RATING = statOf("Vendor rating") ?? VENDORS.stats[3];

/* ───────────────────────── India dot-matrix ─────────────────────────
   44 × 46 mask, rasterised by hand from a simplified outline of India
   ('#' = land). Kashmir at the top, Gujarat bulge west, the peninsula
   tapering south, the north-east beyond the Siliguri corridor, and a
   trail of dots for the Andaman Islands. */
const MASK = [
  ".........##.................................",
  "........#####...............................",
  ".......#######..............................",
  ".......############.........................",
  "........##########..........................",
  "........#########...........................",
  "........#########...........................",
  ".........########...........................",
  "..........######............................",
  ".........########...........................",
  ".........##########.........................",
  "........###########.........................",
  ".......############....................###..",
  "......#############..................######.",
  "....#################.........#.....########",
  "...######################.....#....#######..",
  "..##########################..###########...",
  "...############################.#########....",
  "....##########################..########....",
  "....##########################......####....",
  ".##############################....####.....",
  "###############################....###......",
  ".##############################.....##......",
  "..#############################.....#.......",
  "..####.########################.............",
  "....##.#####################................",
  ".......#####################................",
  ".......###################..................",
  ".......##################...................",
  ".......#################....................",
  ".......################.....................",
  "........##############......................",
  "........#############.......................",
  "........###########.........................",
  ".........#########..........................",
  ".........#########..........................",
  "..........########..........................",
  "..........#########.................#.......",
  "..........########..................#.......",
  "...........#######..................#.......",
  "...........#######..................#.......",
  "............######..........................",
  "............#####...........................",
  "............#####...........................",
  ".............###............................",
  "............................................",
];
const COLS = 44;
const ROWS = MASK.length;
/** Plate units: width 1000, height follows the mask's aspect. */
const PLATE_W = 1000;
const PLATE_H = (PLATE_W * ROWS) / COLS;

type Side = "l" | "r" | "t";
interface HubLayout {
  x: number;
  y: number;
  /** Stem height in px (desktop). */
  stem: number;
  side: Side;
  /** Keep the label on phones (crowded clusters drop theirs). */
  phoneLabel?: boolean;
}

/** Positions (% of the plate) projected from each city's lat/long onto the mask. */
const HUB_LAYOUT: Record<string, HubLayout> = {
  Kishangarh: { x: 23.2, y: 36.1, stem: 84, side: "t", phoneLabel: true },
  Makrana: { x: 22.6, y: 34.3, stem: 40, side: "l" },
  Udaipur: { x: 19.3, y: 42.8, stem: 30, side: "l" },
  Jaipur: { x: 26.4, y: 35.0, stem: 50, side: "r" },
  "Delhi NCR": { x: 31.1, y: 29.3, stem: 34, side: "r", phoneLabel: true },
  Ahmedabad: { x: 15.4, y: 48.1, stem: 38, side: "l", phoneLabel: true },
  Silvassa: { x: 16.9, y: 57.3, stem: 46, side: "l" },
  Mumbai: { x: 16.6, y: 61.4, stem: 22, side: "l", phoneLabel: true },
  Pune: { x: 19.9, y: 63.2, stem: 32, side: "r" },
  Hyderabad: { x: 35.4, y: 67.1, stem: 40, side: "r", phoneLabel: true },
  Bengaluru: { x: 32.4, y: 81.9, stem: 34, side: "l", phoneLabel: true },
  Chennai: { x: 41.5, y: 81.5, stem: 44, side: "r", phoneLabel: true },
  Kolkata: { x: 68.8, y: 49.6, stem: 46, side: "r", phoneLabel: true },
};

const HUBS = VENDORS.hubs.map((h) => ({
  city: h.city,
  ...(HUB_LAYOUT[h.city] ?? { x: h.x, y: h.y, stem: 32, side: "r" as Side }),
}));
const ORIGIN = HUBS.find((h) => h.city === "Kishangarh") ?? HUBS[0];
const ARC_TARGETS = ["Delhi NCR", "Mumbai", "Hyderabad", "Bengaluru", "Chennai", "Kolkata"];

/** Land dots, tinted by proximity to a hub. */
const DOTS = MASK.flatMap((row, y) =>
  [...row].flatMap((c, x) => {
    if (c !== "#") return [];
    const cx = x + 0.5;
    const cy = y + 0.5;
    const d = Math.min(
      ...HUBS.map((h) => Math.hypot((h.x / 100) * COLS - cx, (h.y / 100) * ROWS - cy))
    );
    const tier = d < 1.25 ? 2 : d < 2.6 ? 1 : 0;
    return [{ cx, cy, tier, key: `${x}-${y}` }];
  })
);
const DOT_FILL = ["rgba(14,13,12,0.22)", "rgba(215,156,177,0.75)", "rgba(91,31,58,0.45)"];

/* ───────────────────────── section ───────────────────────── */

export function VendorsSection() {
  return (
    <section
      id="vendors"
      className="relative overflow-x-clip bg-white py-24 sm:py-32 lg:py-36 text-ink"
    >
      {/* Ambient depth layers */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Parallax speed={0.35} className="absolute -left-48 top-10">
          <div className="h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle,rgba(194,162,113,0.22),transparent_65%)]" />
        </Parallax>
        <Parallax speed={-0.25} className="absolute -right-40 top-[48%]">
          <div className="h-[46rem] w-[46rem] rounded-full bg-[radial-gradient(circle,rgba(91,31,58,0.09),transparent_65%)]" />
        </Parallax>
      </div>

      <div className="site-container relative z-10">
        <VendorPitch />
        <div className="mt-28 h-px w-full bg-ink/10 sm:mt-36 lg:mt-44" />
        <NetworkBlock />
      </div>
    </section>
  );
}

/* ───────────────────────── 1 · For vendors ───────────────────────── */

function VendorPitch() {
  return (
    <div className="grid grid-cols-12 items-center gap-x-6 gap-y-16 lg:gap-x-12">
      <div className="col-span-12 lg:col-span-7">
        <VendorWindow />
      </div>

      <div className="col-span-12 lg:col-span-5 lg:pl-6">
        <Parallax speed={-0.08}>
          <Reveal className="flex items-center gap-4">
            <span className="eyebrow text-plum">{VENDORS.eyebrow}</span>
          </Reveal>
          <SplitReveal
            text={VENDORS.title}
            accentWords={[6]}
            accentClassName="text-plum"
            className="mt-7 font-display text-[clamp(2.35rem,3.9vw,3.95rem)] font-light leading-[0.95] tracking-[-0.02em]"
          />
          <Reveal delay={0.15}>
            <p className="mt-8 max-w-md text-base font-light leading-relaxed text-ink/65 sm:text-lg">
              {VENDORS.body}
            </p>
          </Reveal>
          <Reveal delay={0.25} className="mt-10">
            <StonButton
              variant="plum"
              size="lg"
              onClick={() =>
                toast.success("Vendor Space is opening soon — we'll be in touch")
              }
            >
              {VENDORS.cta}
            </StonButton>
          </Reveal>
          <Reveal delay={0.35}>
            <div className="mt-12 flex items-center gap-5 border-t border-ink/10 pt-6">
              <span className="font-display text-4xl font-light leading-none">
                {RATING.value}
                <span className="ml-1 text-2xl text-gold">{RATING.suffix}</span>
              </span>
              <span className="eyebrow text-ink/55">{RATING.label}</span>
            </div>
          </Reveal>
        </Parallax>
      </div>
    </div>
  );
}

/** The showroom image set deep inside a passe-partout, with floating glass chips. */
function VendorWindow() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center 0.6"],
  });
  const settle = useSpring(scrollYProgress, SPRING_SCROLL);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, SPRING_TILT);
  const sy = useSpring(my, SPRING_TILT);
  const rotateX = useTransform([settle, sy], ([s, m]: number[]) => (1 - s) * 20 - m * 8);
  const rotateY = useTransform(sx, (v) => v * 8);
  const lift = useTransform(settle, [0, 1], [-90, 0]);

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative mx-auto w-full max-w-[780px] px-3 sm:px-8 lg:px-0"
      style={
        {
          perspective: 1500,
          perspectiveOrigin: "50% 40%",
          "--bar": "clamp(16px, 3vw, 42px)",
        } as CSSProperties
      }
    >
      <motion.div
        className="relative aspect-[4/3.05] w-full"
        style={
          reduce
            ? { transformStyle: "preserve-3d" }
            : { rotateX, rotateY, z: lift, transformStyle: "preserve-3d" }
        }
      >
        {/* Deep layers: stone slab + gold hairline frame */}
        <div
          aria-hidden="true"
          className="absolute -left-[6%] -top-[8%] h-[58%] w-[44%] rounded-[4px] bg-[linear-gradient(140deg,#e6ddd0,#d6c8b4_55%,#e9e1d5)] ring-1 ring-ink/5"
          style={{ transform: "translateZ(-170px)" }}
        />
        <div
          aria-hidden="true"
          className="absolute left-[5%] top-[7%] h-full w-full rounded-[4px] border border-gold/60"
          style={{ transform: "translateZ(-95px)" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-[6%] rounded-[8px] bg-ink/35 blur-2xl"
          style={{ transform: "translateZ(-60px) translateY(7%)" }}
        />

        {/* The image, set back inside the frame */}
        <div className="absolute inset-0" style={{ transform: "translateZ(-38px)" }}>
          <div className="absolute inset-[calc(var(--bar)*0.45)]">
            <ParallaxImage
              src={VENDORS.image}
              alt={VENDORS.imageAlt}
              strength={0.07}
              className="h-full w-full bg-graphite"
              sizes="(min-width: 1024px) 55vw, 100vw"
            />
            {/* Hotspot on the hero slab */}
            <span aria-hidden="true" className="absolute left-[27%] top-[47%] block h-3.5 w-3.5">
              <span className="absolute inset-0 rounded-full bg-paper/80 animate-pulse-ring" />
              <span className="absolute inset-0 rounded-full bg-paper shadow-[0_0_0_5px_rgba(251,248,243,0.35)]" />
            </span>
          </div>
        </div>

        {/* Passe-partout */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-0 top-0 h-[var(--bar)] bg-paper" />
          <div className="absolute inset-x-0 bottom-0 h-[var(--bar)] bg-paper" />
          <div className="absolute inset-y-0 left-0 w-[var(--bar)] bg-paper" />
          <div className="absolute inset-y-0 right-0 w-[var(--bar)] bg-paper" />
          <div className="absolute inset-[var(--bar)] shadow-[inset_0_0_0_1px_rgba(14,13,12,0.22),inset_0_22px_44px_-14px_rgba(14,13,12,0.6),inset_14px_0_30px_-18px_rgba(14,13,12,0.45),inset_-10px_0_30px_-18px_rgba(14,13,12,0.3)]" />
          <div className="absolute inset-[calc(var(--bar)-4px)] border-[4px] border-white/80" />
          <div className="absolute inset-0 rounded-[2px] ring-1 ring-ink/10" />
          <div className="absolute inset-x-[var(--bar)] bottom-0 hidden h-[var(--bar)] items-center justify-between sm:flex">
            <span className="eyebrow text-ink/45">Vendor Space</span>
            <span className="eyebrow text-ink/45">STON</span>
          </div>
        </div>

        {/* Floating glass chips */}
        <FloatChip
          z={150}
          delay={0}
          className="bottom-[10%] -left-1 sm:-left-[4%] lg:-left-[3%]"
        >
          <div className="rounded-2xl bg-ink/90 px-4 py-3 text-cream shadow-[0_34px_60px_-22px_rgba(14,13,12,0.75)] ring-1 ring-white/10 sm:px-6 sm:py-5">
            <p className="font-display text-[2rem] font-light leading-none sm:text-[2.6rem]">
              <Counter value={VENDOR_COUNT.value} />
              <span className="text-gold">{VENDOR_COUNT.suffix}</span>
            </p>
            <p className="eyebrow mt-2 text-cream/65">Verified vendors on STON</p>
          </div>
        </FloatChip>

        <FloatChip
          z={105}
          delay={0.8}
          className="right-0 top-[10%] sm:-right-[4%] lg:-right-[2%]"
        >
          <div className="rounded-2xl bg-paper/95 px-4 py-3 text-ink shadow-[0_30px_50px_-24px_rgba(14,13,12,0.55)] ring-1 ring-ink/10 sm:px-5 sm:py-4">
            <p className="eyebrow flex items-center gap-2.5 text-ink/55">
              <span className="relative inline-block h-2 w-2">
                <span className="absolute inset-0 rounded-full bg-plum animate-pulse-ring" />
                <span className="absolute inset-0 rounded-full bg-plum" />
              </span>
              Avg. response
            </p>
            <p className="mt-2 font-display text-3xl font-light leading-none sm:text-4xl">
              <Counter value={RESPONSE.value} />
              <span className="ml-1 text-xl text-plum sm:text-2xl">
                {RESPONSE.suffix.trim()}
              </span>
            </p>
          </div>
        </FloatChip>

        <FloatChip z={75} delay={1.6} className="-bottom-4 right-[10%] sm:-bottom-5">
          <div className="flex items-center gap-2.5 rounded-full bg-plum px-4 py-2.5 text-paper shadow-[0_22px_40px_-18px_rgba(58,19,38,0.8)]">
            <span className="font-display text-xl leading-none">
              {VENDORS.stats[0].value}
            </span>
            <span className="eyebrow text-paper/80">{VENDORS.stats[0].label}</span>
          </div>
        </FloatChip>
      </motion.div>
    </div>
  );
}

function FloatChip({
  children,
  className,
  z,
  delay,
}: {
  children: ReactNode;
  className?: string;
  z: number;
  delay: number;
}) {
  const reduce = useReducedMotionSafe();
  return (
    <motion.div
      className={`absolute z-10 ${className ?? ""}`}
      style={{ z, transformStyle: "preserve-3d" }}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 1.2, delay: 0.3 + delay * 0.25, ease: EASE_EXPO }}
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -9, 0] }}
        transition={{ duration: 6, delay, repeat: Infinity, ease: "easeInOut" }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/* ───────────────────────── 2 · Our network ───────────────────────── */

function NetworkBlock() {
  const hubLabel = HEADLINE_STATS.find((s) => s.label === "Hub cities")?.label ?? "Hub cities";
  return (
    <div className="relative mt-24 grid grid-cols-12 gap-x-6 sm:mt-32 lg:mt-40 lg:gap-x-12">
      {/* Radar rings behind the map */}
      <Parallax
        speed={0.18}
        className="pointer-events-none absolute right-[-10%] top-[-6%] hidden w-[70%] lg:block"
      >
        <svg aria-hidden="true" viewBox="0 0 100 100" className="w-full">
          {[48, 38, 28, 18].map((r) => (
            <circle
              key={r}
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke="rgba(14,13,12,0.07)"
              strokeWidth="0.12"
            />
          ))}
        </svg>
      </Parallax>

      <div className="relative col-span-12 lg:col-span-4 lg:row-start-1 lg:pt-6">
        <Reveal className="flex items-center gap-4">
          <span className="eyebrow text-plum">
            {VENDORS.hubs.length} {hubLabel}
          </span>
        </Reveal>
        <SplitReveal
          as="h3"
          text={VENDORS.networkTitle}
          accentWords={[1]}
          accentClassName="text-plum"
          className="mt-7 font-display text-[clamp(2.55rem,4.3vw,4.3rem)] font-light leading-[0.92] tracking-[-0.02em]"
        />
        <Reveal delay={0.15}>
          <p className="mt-7 max-w-sm text-base font-light leading-relaxed text-ink/65 sm:text-lg">
            {VENDORS.networkBody}
          </p>
        </Reveal>
      </div>

      <div className="relative col-span-12 mt-10 sm:mt-14 lg:col-span-8 lg:col-start-5 lg:row-span-2 lg:row-start-1 lg:mt-0">
        <IndiaMap />
        <ul className="mt-12 flex flex-wrap gap-2 md:hidden" aria-label="Hub cities">
          {HUBS.map((h) => (
            <li
              key={h.city}
              className="flex items-center gap-2 rounded-full border border-ink/10 bg-paper/70 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ink/75"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${h === ORIGIN ? "bg-gold" : "bg-plum"}`}
              />
              {h.city}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative col-span-12 mt-12 lg:col-span-4 lg:row-start-2 lg:mt-14">
        <NetworkStats />
      </div>
    </div>
  );
}

function NetworkStats() {
  return (
    <dl className="grid grid-cols-2 border-t border-ink/10 lg:grid-cols-1">
      {VENDORS.stats.map((s, i) => (
        <Reveal
          key={s.label}
          delay={i * 0.08}
          y={24}
          className={`flex flex-col gap-3 border-b border-ink/10 py-6 sm:py-8 lg:flex-row lg:items-end lg:justify-between lg:gap-6 lg:py-7 ${
            i % 2 === 0 ? "border-r pr-4 lg:border-r-0 lg:pr-0" : "pl-5 lg:pl-0"
          }`}
        >
          <dt className="eyebrow order-2 text-ink/55 lg:pb-2 lg:text-right">{s.label}</dt>
          <dd className="order-1 font-display text-[clamp(2.65rem,3.7vw,3.6rem)] font-light leading-none tracking-[-0.02em]">
            <Counter value={s.value} decimals={s.decimals ?? 0} />
            {s.suffix && (
              <span
                className={`ml-1 ${
                  s.suffix.trim() === "min"
                    ? "text-[0.42em] text-plum"
                    : "text-[0.55em] text-gold"
                }`}
              >
                {s.suffix.trim()}
              </span>
            )}
          </dd>
        </Reveal>
      ))}
    </dl>
  );
}

/** Table-top dotted India: a stone plate laid back in 3D that rises as it scrolls in. */
function IndiaMap() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const compact = useCompact();
  const play = useInView(wrapRef, { once: true, amount: 0.25 });
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start end", "center 0.55"],
  });
  const p = useSpring(scrollYProgress, SPRING_SCROLL);
  const [fromX, toX] = compact ? [30, 14] : [55, 24];
  const rx = useTransform(p, (v) => (reduce ? (compact ? 18 : 32) : fromX + (toX - fromX) * v));
  const rz = useTransform(p, (v) => (reduce ? -6 : -8 + 3 * v));
  const scale = useTransform(p, (v) => (reduce ? 1 : 0.9 + 0.1 * v));
  const plate = useMotionTemplate`scale(${scale}) rotateX(${rx}deg) rotateZ(${rz}deg)`;
  const nrx = useTransform(rx, (v) => -v);
  const nrz = useTransform(rz, (v) => -v);
  const billboard = useMotionTemplate`rotateZ(${nrz}deg) rotateX(${nrx}deg)`;

  return (
    <div
      ref={wrapRef}
      className="relative mx-auto w-full max-w-[660px] pt-6 sm:pt-10"
      style={{ perspective: compact ? 1100 : 1700, perspectiveOrigin: "50% 10%" }}
    >
      <motion.div
        className="relative w-full"
        style={{
          aspectRatio: `${COLS} / ${ROWS}`,
          transform: plate,
          transformStyle: "preserve-3d",
          transformOrigin: "50% 55%",
        }}
      >
        {/* Cast shadow + slab thickness */}
        <div
          aria-hidden="true"
          className="absolute inset-[3%] rounded-[12px] bg-ink/30 blur-2xl"
          style={{ transform: "translateZ(-80px)" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-full h-3.5 origin-top bg-gradient-to-b from-[#ddd2c2] to-[#bfb19d]"
          style={{ transform: "rotateX(-90deg)" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-full w-3.5 origin-left bg-gradient-to-r from-[#d4c8b6] to-[#b8aa95]"
          style={{ transform: "rotateY(90deg)" }}
        />

        {/* Plate surface */}
        <div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden rounded-[3px] bg-[linear-gradient(160deg,#ffffff_0%,#ffffff_55%,#ece4d8_100%)] ring-1 ring-ink/10"
        >
          <svg viewBox={`0 0 ${PLATE_W} ${PLATE_H}`} className="absolute inset-0 h-full w-full">
            <g fill="none" stroke="rgba(194,162,113,0.32)" strokeLinecap="round">
              <path d="M-20 140 C 180 210 320 90 560 190 S 880 330 1030 260" strokeWidth="1.4" />
              <path d="M-20 720 C 160 640 300 800 520 760 S 820 600 1030 700" strokeWidth="1" />
              <path d="M600 -20 C 640 200 760 300 720 520 S 820 900 900 1070" strokeWidth="0.8" />
            </g>
          </svg>
          <motion.svg
            viewBox={`0 0 ${COLS} ${ROWS}`}
            className="absolute inset-0 h-full w-full"
            initial={
              reduce
                ? false
                : { clipPath: `circle(0% at ${ORIGIN.x}% ${ORIGIN.y}%)` }
            }
            animate={
              play || reduce
                ? { clipPath: `circle(150% at ${ORIGIN.x}% ${ORIGIN.y}%)` }
                : undefined
            }
            transition={{ duration: 2.6, ease: EASE_EXPO }}
          >
            {DOTS.map((d) => (
              <circle
                key={d.key}
                cx={d.cx}
                cy={d.cy}
                r={d.tier === 0 ? 0.2 : 0.22}
                fill={DOT_FILL[d.tier]}
              />
            ))}
          </motion.svg>

          {/* Engraved cartography */}
          <span className="eyebrow absolute left-[5%] top-[4%] text-ink/40">STON · India</span>
          <div className="absolute right-[6%] top-[4%] flex flex-col items-center gap-1 text-ink/40">
            <span className="eyebrow">N</span>
            <span className="h-8 w-px bg-gradient-to-b from-ink/40 to-transparent" />
          </div>
          <span className="absolute left-[3%] top-[66%] hidden font-display text-lg text-ink/30 md:block">
            Arabian Sea
          </span>
          <span className="absolute left-[55%] top-[66%] hidden font-display text-lg text-ink/30 md:block">
            Bay of Bengal
          </span>
        </div>

        {/* Arcs from Kishangarh */}
        {ARC_TARGETS.map((city, i) => (
          <Arc key={city} city={city} index={i} play={play} reduce={reduce} />
        ))}

        {/* Hub pins */}
        {HUBS.map((h, i) => (
          <HubPin
            key={h.city}
            hub={h}
            index={i}
            play={play || reduce}
            billboard={billboard}
            compact={compact}
          />
        ))}
      </motion.div>
    </div>
  );
}

function Arc({
  city,
  index,
  play,
  reduce,
}: {
  city: string;
  index: number;
  play: boolean;
  reduce: boolean;
}) {
  const target = HUBS.find((h) => h.city === city);
  if (!target) return null;
  // Rounded so server and client render identical attribute strings.
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const dx = ((target.x - ORIGIN.x) / 100) * PLATE_W;
  const dy = ((target.y - ORIGIN.y) / 100) * PLATE_H;
  const len = r1(Math.hypot(dx, dy));
  const angle = r1((Math.atan2(dy, dx) * 180) / Math.PI);
  const peak = r1(Math.min(len * 0.3, 150));
  const h = r1(peak + 10);
  const d = `M0 ${h} Q ${r1(len / 2)} ${r1(h - peak * 2)} ${len} ${h}`;
  const delay = 0.7 + index * 0.14;

  return (
    <div
      aria-hidden="true"
      className="absolute h-0"
      style={{
        left: `${ORIGIN.x}%`,
        top: `${ORIGIN.y}%`,
        width: `${r1((len / PLATE_W) * 100)}%`,
        transformOrigin: "0 0",
        transform: `rotateZ(${angle}deg) rotateX(-42deg)`,
      }}
    >
      <svg
        viewBox={`0 0 ${len} ${h}`}
        className="absolute bottom-0 left-0 w-full overflow-visible"
        style={{ aspectRatio: `${len} / ${h}` }}
      >
        <motion.path
          d={d}
          fill="none"
          stroke="rgba(91,31,58,0.38)"
          strokeWidth={2.2}
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={play || reduce ? { pathLength: 1 } : undefined}
          transition={{ duration: 1.8, delay, ease: EASE_EXPO }}
        />
        <motion.path
          d={d}
          fill="none"
          stroke="#c2a271"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeDasharray="5 13"
          initial={{ opacity: 0 }}
          animate={play || reduce ? { opacity: 1 } : undefined}
          transition={{ duration: 1, delay: delay + 1.1 }}
        >
          {!reduce && (
            <animate
              attributeName="stroke-dashoffset"
              from="0"
              to="-36"
              dur="1.6s"
              repeatCount="indefinite"
            />
          )}
        </motion.path>
        {!reduce && play && (
          <circle r={6} fill="#d79cb1" opacity={0.95}>
            <animateMotion
              dur={`${2.8 + index * 0.35}s`}
              begin={`${delay + 1}s`}
              repeatCount="indefinite"
              path={d}
              keyPoints="1;0"
              keyTimes="0;1"
              calcMode="linear"
            />
          </circle>
        )}
      </svg>
    </div>
  );
}

function HubPin({
  hub,
  index,
  play,
  billboard,
  compact,
}: {
  hub: (typeof HUBS)[number];
  index: number;
  play: boolean;
  billboard: MotionValue<string>;
  compact: boolean;
}) {
  const main = hub === ORIGIN;
  const stem = Math.round(hub.stem * (compact ? 0.55 : 1));
  const showLabel = !compact || hub.phoneLabel;
  const delay = 0.5 + index * 0.07;

  const labelPos: Record<Side, string> = {
    l: "right-3 top-1/2 -translate-y-1/2",
    r: "left-3 top-1/2 -translate-y-1/2",
    t: "bottom-3.5 left-1/2 -translate-x-1/2",
  };

  return (
    <div
      className="absolute h-0 w-0"
      style={{ left: `${hub.x}%`, top: `${hub.y}%`, transformStyle: "preserve-3d" }}
    >
      {/* Halo on the plate */}
      <span
        aria-hidden="true"
        className={`absolute rounded-full border ${
          main
            ? "-left-3 -top-3 h-6 w-6 border-gold"
            : "-left-2 -top-2 h-4 w-4 border-plum/60"
        } animate-pulse-ring`}
        style={{ animationDelay: `${(index % 5) * 0.45}s` }}
      />
      <span
        aria-hidden="true"
        className={`absolute rounded-full ${
          main ? "-left-1 -top-1 h-2 w-2 bg-gold" : "-left-[3px] -top-[3px] h-1.5 w-1.5 bg-plum/70"
        }`}
      />

      {/* Billboard — counter-rotated so it stands up and faces the viewer */}
      <motion.div
        className="absolute left-0 top-0 h-0 w-0"
        style={{ transform: billboard, transformStyle: "preserve-3d" }}
      >
        <motion.span
          aria-hidden="true"
          className="absolute bottom-0 left-[-1px] w-[2px] origin-bottom rounded-full bg-gradient-to-t from-[#a8864f] via-gold to-gold/30"
          style={{ height: stem }}
          initial={{ scaleY: 0 }}
          animate={play ? { scaleY: 1 } : undefined}
          transition={{ duration: 1.1, delay, ease: EASE_EXPO }}
        />
        <motion.div
          className="absolute left-0"
          style={{ bottom: stem }}
          initial={{ opacity: 0, y: stem * 0.6 }}
          animate={play ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 1.1, delay, ease: EASE_EXPO }}
        >
          <span
            aria-hidden="true"
            className={`absolute block -translate-x-1/2 translate-y-1/2 rounded-full ${
              main
                ? "h-4 w-4 bg-plum shadow-[0_0_0_4px_rgba(194,162,113,0.55),0_0_26px_6px_rgba(215,156,177,0.75)]"
                : "h-2.5 w-2.5 bg-plum shadow-[0_0_0_3px_rgba(215,156,177,0.45),0_0_16px_3px_rgba(215,156,177,0.6)]"
            }`}
          />
          {showLabel && (
            <span
              className={`absolute whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium uppercase leading-none tracking-[0.16em] shadow-[0_8px_20px_-10px_rgba(14,13,12,0.5)] ${
                labelPos[hub.side]
              } ${
                main
                  ? "bg-plum text-paper ring-1 ring-gold/60"
                  : "bg-paper/95 text-ink/85 ring-1 ring-ink/10"
              }`}
            >
              {hub.city}
            </span>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
