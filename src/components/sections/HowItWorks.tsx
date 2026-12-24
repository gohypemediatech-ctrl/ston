"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { MapPin } from "lucide-react";
import {
  easeInOut,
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
import { Parallax, Reveal, SplitReveal, SPRING_SOFT } from "@/components/fx";
import { HOW_IT_WORKS } from "@/data/site";

/* ─────────────────────────────────────────────────────────────
   How it works — pinned 3D card-deck sequence (desktop ≥ lg),
   vertical 3D-rising sequence below lg.
   ───────────────────────────────────────────────────────────── */

type Step = (typeof HOW_IT_WORKS.steps)[number];

const STEPS = HOW_IT_WORKS.steps;
const TOTAL = String(STEPS.length).padStart(2, "0");
const TITLE_ACCENT = [HOW_IT_WORKS.title.split(" ").length - 1];
/** Short tab labels derived from the step titles: Discover · Visualise · Finalise. */
const TAB_LABELS = STEPS.map((s) => s.title.split(" ")[0].replace(/[^A-Za-z]/g, ""));
const STOCKYARD_CAPTION = "Inspect in person at the vendor\u2019s stockyard";
const SAT_LABELS = ["Compare", "Share"];

/* Scroll timeline: progress p (0–1 through the pinned stage) → step position t (0–2). */
const P_KEYS = [0, 0.2, 0.38, 0.56, 0.74, 1];
const T_KEYS = [0, 0, 1, 1, 2, 2];
const T_EASE = [easeInOut, easeInOut, easeInOut, easeInOut, easeInOut];
/** Scroll position (as p) each tab jumps to — inside that step's hold. */
const STEP_ANCHORS = [0.06, 0.47, 0.87];
/** Tab progress bar — creeps through the active tab's third while it holds. */
const BAR_KEYS = [0.035, 0.3, 0.37, 0.63, 0.7, 1];

/* Deck card sizes (each card keeps its image's natural aspect). */
interface CardGeometry {
  w: string;
  ratio: number;
  sizes: string;
}
const CARD_GEOMETRY: CardGeometry[] = [
  { w: "min(27vw, 410px, 43vh)", ratio: 948 / 800, sizes: "(min-width: 1520px) 410px, 27vw" },
  { w: "min(34vw, 520px, 58vh)", ratio: 640 / 800, sizes: "(min-width: 1530px) 520px, 34vw" },
  { w: "min(43vw, 660px, 84vh)", ratio: 788 / 1400, sizes: "(min-width: 1535px) 660px, 43vw" },
];
const SAT_W = "min(12vw, 180px, 20vh)";
const SAT_RATIO = 948 / 800;

/* Card pose relative to its own position in the deck: d = t - index.
   d < 0 waiting in the stack · d = 0 facing the viewer · d > 0 peeled away. */
const D_KEYS = [-2, -1, 0, 0.5, 1];
const DECK = {
  x: [78, 40, 0, -60, -170],
  y: [-34, -18, 0, 10, 24],
  z: [-460, -230, 0, -10, -80],
  rotateX: [4, 2, 0, 4, 7],
  rotateY: [-16, -9, 0, -52, -100],
  rotateZ: [4.5, 2.2, 0, -2.5, -5],
  shade: [0.74, 0.5, 0, 0.45, 0.9],
};

interface SatPose {
  x: string;
  y: string;
  z: number;
  rotateY: number;
  rotateZ: number;
}
interface SatConfig {
  from: SatPose;
  at: SatPose;
  to: SatPose;
  float: number;
  delay: number;
}
/** Step 2 satellites (x/y in % of the satellite's own size). */
const SATELLITES: SatConfig[] = [
  {
    from: { x: "-35%", y: "15%", z: -300, rotateY: 0, rotateZ: 0 },
    at: { x: "-126%", y: "58%", z: 170, rotateY: 16, rotateZ: -6 },
    to: { x: "-205%", y: "110%", z: 360, rotateY: 28, rotateZ: -12 },
    float: 6.4,
    delay: 0,
  },
  {
    from: { x: "35%", y: "-10%", z: -320, rotateY: 0, rotateZ: 0 },
    at: { x: "120%", y: "-50%", z: 230, rotateY: -15, rotateZ: 6 },
    to: { x: "215%", y: "-95%", z: 420, rotateY: -26, rotateZ: 12 },
    float: 7.2,
    delay: 0.9,
  },
];

/** Gold dust motes drifting at different depths. */
const DUST = [
  { left: "7%", top: "26%", size: 3, speed: 0.7 },
  { left: "41%", top: "16%", size: 2, speed: 1.2 },
  { left: "56%", top: "84%", size: 4, speed: 0.45 },
  { left: "88%", top: "28%", size: 2.5, speed: 0.95 },
  { left: "94%", top: "72%", size: 3.5, speed: 0.55 },
  { left: "29%", top: "90%", size: 2, speed: 1.35 },
  { left: "72%", top: "12%", size: 3, speed: 0.8 },
  { left: "18%", top: "62%", size: 2, speed: 1.05 },
];

const GRID_BG: CSSProperties = {
  backgroundImage:
    "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
  backgroundSize: "88px 88px",
  maskImage: "radial-gradient(ellipse 75% 70% at 62% 52%, #000 25%, transparent 78%)",
  WebkitMaskImage: "radial-gradient(ellipse 75% 70% at 62% 52%, #000 25%, transparent 78%)",
};

function boxStyle(w: string, ratio: number): CSSProperties {
  return {
    width: w,
    height: `calc(${w} * ${ratio})`,
    left: `calc(50% - ${w} / 2)`,
    top: `calc(50% - ${w} * ${ratio} / 2)`,
  };
}

/* ─────────────────────────────────────────────────────────────
   Section
   ───────────────────────────────────────────────────────────── */

export function HowItWorks() {
  return (
    <section id="how" className="relative overflow-x-clip bg-ink text-cream">
      <PinnedStage />
      <MobileSequence />
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   Desktop: pinned stage
   ───────────────────────────────────────────────────────────── */

function PinnedStage() {
  const reduce = useReducedMotionSafe();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start start", "end end"],
  });
  const { scrollYProgress: enterP } = useScroll({
    target: wrapRef,
    offset: ["start end", "start start"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const p = reduce ? scrollYProgress : smooth;
  const t = useTransform(p, P_KEYS, T_KEYS, { ease: T_EASE });

  useMotionValueEvent(t, "change", (v) => {
    const next = Math.min(STEPS.length - 1, Math.max(0, Math.round(v)));
    setActive((prev) => (prev === next ? prev : next));
  });

  // Mouse parallax (springy) for the deck + background layers.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, SPRING_SOFT);
  const smy = useSpring(my, SPRING_SOFT);
  const tiltY = useTransform(smx, [-0.5, 0.5], [-6, 6]);
  const tiltX = useTransform(smy, [-0.5, 0.5], [6, -6]);
  const gx = useTransform(smx, [-0.5, 0.5], [12, 88]);
  const gy = useTransform(smy, [-0.5, 0.5], [6, 80]);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.2), rgba(255,255,255,0) 58%)`;
  const bgX = useTransform(smx, [-0.5, 0.5], [22, -22]);
  const bgY = useTransform(smy, [-0.5, 0.5], [14, -14]);

  // Entry: the deck rises out of depth as the section scrolls in.
  const enterRX = useTransform(enterP, [0, 1], [24, 0]);
  const enterY = useTransform(enterP, [0, 1], [180, 0]);
  const enterZ = useTransform(enterP, [0, 1], [-260, 0]);
  const textY = useTransform(enterP, [0, 1], [90, 0]);

  // Background drift with progress.
  const glowX = useTransform(p, [0, 1], ["-10%", "12%"]);
  const glowY = useTransform(p, [0, 1], ["8%", "-10%"]);
  const goldX = useTransform(p, [0, 1], ["14%", "-18%"]);
  const cueOpacity = useTransform(p, [0, 0.07], [1, 0]);
  const counterY = useTransform(t, (v) => `${-(reduce ? Math.round(v) : v)}em`);

  const jumpTo = (index: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    const y = Math.round(top + travel * STEP_ANCHORS[index]);
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: reduce ? 0 : 1.6 });
    else window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div ref={wrapRef} className="relative hidden h-[420vh] lg:block">
      <div
        className="sticky top-0 h-screen overflow-hidden"
        onPointerMove={(e) => {
          if (reduce || e.pointerType === "touch") return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
        }}
      >
        {/* ── Background depth ─────────────────────────────── */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0" style={GRID_BG} />
          <motion.div
            className="absolute right-[4%] top-[14%] h-[82vmin] w-[82vmin] rounded-full"
            style={{
              background:
                "radial-gradient(closest-side, rgba(91,31,58,0.58), rgba(91,31,58,0.2) 55%, rgba(91,31,58,0) 100%)",
              ...(reduce ? {} : { x: glowX, y: glowY }),
            }}
          />
          <motion.div
            className="absolute left-[44%] top-[36%] h-[50vmin] w-[50vmin] rounded-full"
            style={{
              background:
                "radial-gradient(closest-side, rgba(194,162,113,0.16), rgba(194,162,113,0) 100%)",
              ...(reduce ? {} : { x: goldX }),
            }}
          />
          <div className="absolute -left-[12vw] bottom-[-20vh] h-[60vmin] w-[60vmin] rounded-full bg-[radial-gradient(closest-side,rgba(194,162,113,0.07),transparent)]" />
          <motion.div
            className="absolute inset-0 opacity-50"
            style={reduce ? undefined : { x: bgX, y: bgY }}
          >
            {STEPS.map((s, i) => (
              <GiantNumeral key={s.no} no={s.no} index={i} t={t} reduce={reduce} />
            ))}
          </motion.div>
          {DUST.map((d, i) => (
            <DustMote key={i} mote={d} p={p} reduce={reduce} />
          ))}
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink to-transparent" />
        </div>

        {/* ── Content ──────────────────────────────────────── */}
        <div className="site-container relative flex h-full flex-col pb-8 pt-[104px] [@media(max-height:780px)]:pt-24">
          {/* Row 1: heading + numbered step tabs */}
          <div className="grid grid-cols-12 items-end gap-x-6">
            <motion.div className="col-span-5" style={reduce ? undefined : { y: textY }}>
              <div className="flex items-center gap-4">
                <span className="eyebrow text-gold-soft/90">{HOW_IT_WORKS.eyebrow}</span>
              </div>
              <SplitReveal
                as="h2"
                text={HOW_IT_WORKS.title}
                accentWords={TITLE_ACCENT}
                className="mt-5 text-balance font-display text-[clamp(2.1rem,2.9vw,3.05rem)] font-light leading-[0.98] tracking-[-0.02em] text-cream [@media(max-height:780px)]:text-[clamp(1.9rem,2.45vw,2.5rem)]"
              />
            </motion.div>
            <div className="col-span-7 pb-2">
              <StepTabs t={t} p={p} active={active} onJump={jumpTo} />
            </div>
          </div>

          {/* Row 2: active step detail + 3D deck */}
          <div className="grid min-h-0 flex-1 grid-cols-12 gap-x-6 pt-6">
            <motion.div
              className="relative z-10 col-span-5 flex flex-col justify-center pr-6"
              style={reduce ? undefined : { y: textY }}
            >
              <div className="flex items-end gap-4">
                <span className="relative inline-block h-[1em] overflow-hidden font-display text-[clamp(3.5rem,5.1vw,5.2rem)] font-light leading-none lining-nums">
                  <motion.span className="block" style={{ y: counterY }}>
                    {STEPS.map((s) => (
                      <span key={s.no} className="text-vein mb-0 block h-[1em] pb-0 pr-[0.08em] leading-none">
                        {s.no}
                      </span>
                    ))}
                  </motion.span>
                </span>
                <span className="pb-[0.9em] font-sans text-[12px] tracking-[0.28em] text-cream/40">
                  / {TOTAL}
                </span>
                <span className="mb-[1.35em] h-px flex-1 bg-gradient-to-r from-white/20 to-transparent" />
              </div>
              <div className="mt-8 grid [@media(max-height:780px)]:mt-5">
                {STEPS.map((s, i) => (
                  <StepDetail key={s.no} step={s} index={i} t={t} reduce={reduce} />
                ))}
              </div>
              <motion.div
                aria-hidden="true"
                className="absolute bottom-2 left-0 flex items-center gap-3 text-cream/45"
                style={{ opacity: cueOpacity }}
              >
                <span className="relative h-10 w-px overflow-hidden bg-white/15">
                  <span className="animate-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-gold" />
                </span>
                <span className="eyebrow">Scroll</span>
              </motion.div>
            </motion.div>

            <div className="relative col-span-7">
              <Floor p={p} reduce={reduce} />
              <div
                className="absolute inset-0"
                style={{ perspective: "1600px", perspectiveOrigin: "50% 46%" }}
              >
                <motion.div
                  className="preserve-3d absolute inset-0"
                  style={reduce ? undefined : { rotateX: enterRX, y: enterY, z: enterZ }}
                >
                  <motion.div
                    className="preserve-3d absolute inset-0"
                    style={reduce ? undefined : { rotateX: tiltX, rotateY: tiltY }}
                  >
                    {STEPS.map((s, i) => (
                      <DeckCard key={s.no} step={s} index={i} t={t} glare={glare} reduce={reduce} />
                    ))}
                    {STEPS[1].extra?.map((ex, j) => (
                      <Satellite
                        key={ex.image}
                        cfg={SATELLITES[j]}
                        label={SAT_LABELS[j]}
                        image={ex.image}
                        alt={ex.alt}
                        t={t}
                        reduce={reduce}
                      />
                    ))}
                  </motion.div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Numbered step tabs with progress bar ─────────────────── */

function StepTabs({
  t,
  p,
  active,
  onJump,
}: {
  t: MotionValue<number>;
  p: MotionValue<number>;
  active: number;
  onJump: (index: number) => void;
}) {
  const fill = useTransform(p, P_KEYS, BAR_KEYS);
  const tipX = useTransform(fill, (v) => `${v * 100}%`);

  return (
    <nav aria-label="How it works steps">
      <ol className="grid grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.no}>
            <TabButton
              no={s.no}
              label={TAB_LABELS[i]}
              index={i}
              t={t}
              current={active === i}
              onClick={() => onJump(i)}
            />
          </li>
        ))}
      </ol>
      <div className="relative h-px w-full bg-white/12">
        <motion.div
          className="absolute -top-px left-0 h-[3px] w-full origin-left rounded-full bg-gradient-to-r from-gold/50 via-gold to-gold-soft"
          style={{ scaleX: fill }}
        />
        <span className="absolute left-1/3 top-1/2 h-2.5 w-px -translate-y-1/2 bg-white/25" />
        <span className="absolute left-2/3 top-1/2 h-2.5 w-px -translate-y-1/2 bg-white/25" />
        <motion.div className="pointer-events-none absolute inset-0" style={{ x: tipX }}>
          <span className="absolute -left-[5px] -top-[4.5px] h-[10px] w-[10px] rounded-full bg-gold-soft shadow-[0_0_16px_4px_rgba(227,207,169,0.55)]" />
        </motion.div>
      </div>
    </nav>
  );
}

function TabButton({
  no,
  label,
  index,
  t,
  current,
  onClick,
}: {
  no: string;
  label: string;
  index: number;
  t: MotionValue<number>;
  current: boolean;
  onClick: () => void;
}) {
  const lit = useTransform(t, [index - 0.6, index, index + 0.6], [0, 1, 0]);
  const dim = useTransform(lit, [0, 1], [0.4, 1]);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={current ? "step" : undefined}
      className="group flex h-16 w-full items-end pb-4 text-left outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-gold"
    >
      <motion.span className="flex items-end gap-3" style={{ opacity: dim }}>
        <span className="relative font-display text-[34px] font-light leading-[0.8] lining-nums">
          <span className="text-outline-cream">{no}</span>
          <motion.span aria-hidden="true" className="absolute inset-0 text-gold" style={{ opacity: lit }}>
            {no}
          </motion.span>
        </span>
        <span className="eyebrow text-cream transition-colors duration-300 group-hover:text-gold-soft">
          {label}
        </span>
      </motion.span>
    </button>
  );
}

/* ── Active step copy (crossfade + slide) ─────────────────── */

function StepDetail({
  step,
  index,
  t,
  reduce,
}: {
  step: Step;
  index: number;
  t: MotionValue<number>;
  reduce: boolean;
}) {
  const opacity = useTransform(t, [index - 0.55, index, index + 0.55], [0, 1, 0]);
  const y = useTransform(t, [index - 1, index, index + 1], [70, 0, -70]);
  const blur = useTransform(t, [index - 0.6, index, index + 0.6], [8, 0, 8]);
  const filter = useMotionTemplate`blur(${blur}px)`;

  return (
    <motion.div
      className="col-start-1 row-start-1"
      style={reduce ? { opacity } : { opacity, y, filter }}
    >
      <h3 className="font-display text-[clamp(1.9rem,2.8vw,2.8rem)] font-light leading-[1.04] tracking-[-0.01em] text-cream">
        {step.title}
      </h3>
      <p className="mt-5 max-w-[29rem] text-base font-light leading-relaxed text-cream/60 xl:text-[17px]">
        {step.body}
      </p>
    </motion.div>
  );
}

/* ── Deck card ────────────────────────────────────────────── */

function DeckCard({
  step,
  index,
  t,
  glare,
  reduce,
}: {
  step: Step;
  index: number;
  t: MotionValue<number>;
  glare: MotionValue<string>;
  reduce: boolean;
}) {
  const geo = CARD_GEOMETRY[index];
  const isLast = index === STEPS.length - 1;
  const d = useTransform(t, (v) => v - index);
  const x = useTransform(d, D_KEYS, DECK.x);
  const y = useTransform(d, D_KEYS, DECK.y);
  const z = useTransform(d, D_KEYS, DECK.z);
  const rotateX = useTransform(d, D_KEYS, DECK.rotateX);
  const rotateY = useTransform(d, D_KEYS, DECK.rotateY);
  const rotateZ = useTransform(d, D_KEYS, DECK.rotateZ);
  // Hinge on the left edge while peeling; pivot on the centre while stacked.
  const originX = useTransform(d, (v) => (v > 0 ? 0 : 0.5));
  const shade = useTransform(d, D_KEYS, DECK.shade);
  const face = useTransform(d, [0.6, 0.92], [1, 0]);
  const lit = useTransform(d, [-0.6, 0, 0.45], [0, 1, 0]);
  const sweepX = useTransform(d, [-0.45, 0.02], ["-120%", "260%"]);
  const sweepO = useTransform(d, [-0.45, -0.32, -0.08, 0.02], [0, 1, 1, 0]);
  const fade = useTransform(d, [-0.7, 0, 0.7], [0, 1, 0]);
  const captionY = useTransform(d, [-0.5, 0], [26, 0]);
  const captionO = useTransform(d, [-0.45, -0.05], [0, 1]);

  return (
    <motion.div
      className="preserve-3d absolute will-change-transform"
      style={{
        ...boxStyle(geo.w, geo.ratio),
        ...(reduce
          ? { opacity: isLast ? undefined : fade }
          : { x, y, z, rotateX, rotateY, rotateZ, originX }),
      }}
    >
      {/* Slab thickness — visible as the card swings open */}
      {!reduce && (
        <motion.div
          aria-hidden="true"
          className="backface-hidden absolute bottom-[22px] right-0 top-[22px] w-[14px] bg-gradient-to-b from-[#efe7db] via-[#bfb19b] to-[#6f6353]"
          style={{ originX: 1, rotateY: -90, opacity: face }}
        />
      )}

      <motion.div
        className="backface-hidden absolute inset-0 overflow-hidden rounded-[22px] border border-gold-soft/25 bg-onyx shadow-[0_60px_120px_-40px_rgba(0,0,0,0.95),0_24px_50px_-28px_rgba(0,0,0,0.8)]"
        style={reduce ? undefined : { opacity: face }}
      >
        <Image src={step.image} alt={step.alt} fill sizes={geo.sizes} className="object-cover" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.1] via-transparent to-ink/30"
        />
        {!reduce && (
          <>
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ backgroundImage: glare, opacity: lit }}
            />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-[linear-gradient(105deg,transparent_25%,rgba(255,255,255,0.32)_50%,transparent_75%)]"
              style={{ x: sweepX, opacity: sweepO }}
            />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-ink"
              style={{ opacity: shade }}
            />
          </>
        )}
      </motion.div>

      {/* Floating step chip */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-5 top-5"
        style={reduce ? undefined : { z: 44, opacity: lit }}
      >
        <span className="flex items-center gap-2.5 rounded-full border border-cream/15 bg-ink/90 px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.24em] text-cream shadow-[0_14px_30px_-12px_rgba(0,0,0,0.8)]">
          <span className="text-gold tabular-nums">{step.no}</span>
          <span className="h-3 w-px bg-white/25" />
          {TAB_LABELS[index]}
        </span>
      </motion.div>

      {isLast && (
        <motion.div
          className="absolute -bottom-6 left-8"
          style={reduce ? undefined : { z: 70, y: captionY, opacity: captionO }}
        >
          <span className="flex items-center gap-3 rounded-full border border-gold-soft/30 bg-ink/90 py-3 pl-3.5 pr-5 text-[13px] text-cream shadow-[0_24px_50px_-14px_rgba(0,0,0,0.85)]">
            <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-gold/15">
              <span className="animate-pulse-ring absolute inset-0 rounded-full border border-gold/50" />
              <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-gold" strokeWidth={1.6} />
            </span>
            {STOCKYARD_CAPTION}
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}

/* ── Step 2 satellites ────────────────────────────────────── */

function Satellite({
  cfg,
  label,
  image,
  alt,
  t,
  reduce,
}: {
  cfg: SatConfig;
  label: string;
  image: string;
  alt: string;
  t: MotionValue<number>;
  reduce: boolean;
}) {
  const keys = [-1, 0, 1];
  const d = useTransform(t, (v) => v - 1);
  const x = useTransform(d, keys, [cfg.from.x, cfg.at.x, cfg.to.x]);
  const y = useTransform(d, keys, [cfg.from.y, cfg.at.y, cfg.to.y]);
  const z = useTransform(d, keys, [cfg.from.z, cfg.at.z, cfg.to.z]);
  const rotateY = useTransform(d, keys, [cfg.from.rotateY, cfg.at.rotateY, cfg.to.rotateY]);
  const rotateZ = useTransform(d, keys, [cfg.from.rotateZ, cfg.at.rotateZ, cfg.to.rotateZ]);
  const opacity = useTransform(d, [-0.5, -0.3, 0.25, 0.5], [0, 1, 1, 0]);

  return (
    <motion.div
      className="absolute"
      style={{
        ...boxStyle(SAT_W, SAT_RATIO),
        ...(reduce
          ? { x: cfg.at.x, y: cfg.at.y, opacity }
          : { x, y, z, rotateY, rotateZ, opacity }),
      }}
    >
      <motion.div
        className="relative h-full w-full"
        animate={reduce ? undefined : { y: [0, -12, 0], rotate: [0, 1.4, 0] }}
        transition={{ duration: cfg.float, delay: cfg.delay, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[16px] border border-gold-soft/30 bg-white shadow-[0_40px_80px_-24px_rgba(0,0,0,0.9)]">
          <Image src={image} alt={alt} fill sizes="180px" className="object-cover object-top" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-ink/15"
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute -bottom-3 left-3 rounded-full border border-cream/15 bg-ink/90 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-cream"
        >
          {label}
        </span>
      </motion.div>
    </motion.div>
  );
}

/* ── Background pieces ────────────────────────────────────── */

function GiantNumeral({
  no,
  index,
  t,
  reduce,
}: {
  no: string;
  index: number;
  t: MotionValue<number>;
  reduce: boolean;
}) {
  const opacity = useTransform(t, [index - 0.6, index, index + 0.6], [0, 1, 0]);
  const y = useTransform(t, [index - 1, index, index + 1], [160, 0, -160]);

  return (
    <motion.span
      className="display text-outline-cream absolute left-[78%] top-[50%] -translate-x-1/2 -translate-y-1/2 select-none text-[36vw] leading-[0.78] lining-nums"
      style={reduce ? { opacity } : { opacity, y }}
    >
      {no}
    </motion.span>
  );
}

function DustMote({
  mote,
  p,
  reduce,
}: {
  mote: (typeof DUST)[number];
  p: MotionValue<number>;
  reduce: boolean;
}) {
  const y = useTransform(p, [0, 1], [mote.speed * 140, -mote.speed * 140]);
  return (
    <motion.span
      className="absolute rounded-full bg-gold-soft/70 shadow-[0_0_14px_3px_rgba(194,162,113,0.35)]"
      style={{
        left: mote.left,
        top: mote.top,
        width: mote.size,
        height: mote.size,
        ...(reduce ? {} : { y }),
      }}
    />
  );
}

/** Perspective floor grid under the deck — a showroom floor receding into depth. */
function Floor({ p, reduce }: { p: MotionValue<number>; reduce: boolean }) {
  const y = useTransform(p, [0, 1], [0, 288]);
  const mask = "radial-gradient(ellipse 50% 55% at 50% 42%, #000 20%, transparent 100%)";
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-[-22%] bottom-[-16%] h-[50%]"
      style={{ perspective: "520px", perspectiveOrigin: "50% 0%" }}
    >
      <div
        className="absolute inset-0 origin-top overflow-hidden"
        style={{ transform: "rotateX(74deg)", maskImage: mask, WebkitMaskImage: mask }}
      >
        <motion.div
          className="absolute inset-x-0 -top-[288px] bottom-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(194,162,113,0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(194,162,113,0.3) 1px, transparent 1px)",
            backgroundSize: "96px 96px",
            ...(reduce ? {} : { y }),
          }}
        />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Below lg: vertical sequence, each card rising in 3D
   ───────────────────────────────────────────────────────────── */

const MOBILE_ASPECT = ["aspect-[800/948]", "aspect-[800/640]", "aspect-[1400/788]"];
const MOBILE_WIDTH = ["mx-auto w-[86%] max-w-[440px]", "mx-auto w-[88%]", "w-full"];

function MobileSequence() {
  return (
    <div className="relative lg:hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-[35vw] top-[3%] h-[115vw] w-[115vw] rounded-full bg-[radial-gradient(closest-side,rgba(91,31,58,0.45),transparent)]" />
        <div className="absolute -right-[40vw] top-[48%] h-[110vw] w-[110vw] rounded-full bg-[radial-gradient(closest-side,rgba(194,162,113,0.1),transparent)]" />
        <div className="absolute inset-0" style={GRID_BG} />
      </div>

      <div className="relative mx-auto w-full max-w-[680px] px-5 py-28 sm:px-8 sm:py-36">
        <header>
          <div className="flex items-center gap-4">
            <span className="eyebrow text-gold-soft/90">{HOW_IT_WORKS.eyebrow}</span>
          </div>
          <SplitReveal
            as="h2"
            text={HOW_IT_WORKS.title}
            accentWords={TITLE_ACCENT}
            className="mt-6 font-display text-[clamp(2.35rem,7.2vw,3.4rem)] font-light leading-[0.95] tracking-[-0.02em] text-cream"
          />
        </header>

        <ol className="mt-20 space-y-28 sm:mt-24 sm:space-y-36">
          {STEPS.map((step, i) => (
            <MobileStep key={step.no} step={step} index={i} />
          ))}
        </ol>
      </div>
    </div>
  );
}

function MobileStep({ step, index }: { step: Step; index: number }) {
  const extra = step.extra;
  const isLast = index === STEPS.length - 1;

  return (
    <li className="relative">
      <div aria-hidden="true" className="pointer-events-none absolute -top-16 right-[-8vw] select-none">
        <Parallax speed={0.22}>
          <span className="display text-outline-cream block text-[46vw] leading-[0.8] opacity-35 lining-nums sm:text-[30vw]">
            {step.no}
          </span>
        </Parallax>
      </div>

      <div className={`relative ${extra ? "pb-14 pt-12" : ""}`}>
        <Parallax speed={0.05} rotateX={8}>
          <Reveal tilt y={70}>
            <div
              className={`relative overflow-hidden rounded-[18px] border border-gold-soft/20 bg-onyx shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ${MOBILE_ASPECT[index]} ${MOBILE_WIDTH[index]}`}
            >
              <Image
                src={step.image}
                alt={step.alt}
                fill
                sizes="(min-width: 640px) 600px, 90vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.1] via-transparent to-ink/25"
              />
            </div>
          </Reveal>
        </Parallax>

        {extra?.map((ex, j) => (
          <div
            key={ex.image}
            className={`absolute z-[2] w-[34%] max-w-[200px] ${j === 0 ? "bottom-0 left-0" : "right-0 top-0"}`}
          >
            <Parallax speed={j === 0 ? -0.14 : 0.12}>
              <Reveal tilt delay={0.15 + j * 0.1}>
                <div
                  className={`relative aspect-[800/948] overflow-hidden rounded-[14px] border border-gold-soft/30 bg-white shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ${j === 0 ? "-rotate-6" : "rotate-6"}`}
                >
                  <Image src={ex.image} alt={ex.alt} fill sizes="200px" className="object-cover object-top" />
                </div>
              </Reveal>
            </Parallax>
          </div>
        ))}

        {isLast && (
          <Reveal delay={0.2} y={20} className="absolute -bottom-5 left-4 z-[2]">
            <span className="flex items-center gap-2.5 rounded-full border border-gold-soft/30 bg-ink/90 py-2.5 pl-2.5 pr-4 text-[12px] text-cream shadow-[0_20px_40px_-12px_rgba(0,0,0,0.85)]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/15">
                <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-gold" strokeWidth={1.6} />
              </span>
              {STOCKYARD_CAPTION}
            </span>
          </Reveal>
        )}
      </div>

      <Reveal className={`relative ${isLast ? "mt-14" : "mt-10"}`} delay={0.05}>
        <div className="flex items-center gap-4">
          <span className="font-display text-[44px] font-light leading-none text-gold lining-nums">
            {step.no}
          </span>
          <span className="h-px flex-1 bg-gradient-to-r from-white/20 to-transparent" />
          <span className="eyebrow text-cream/45">
            {TAB_LABELS[index]}
          </span>
        </div>
        <h3 className="mt-5 font-display text-[clamp(1.9rem,6.75vw,2.6rem)] font-light leading-[1.04] tracking-[-0.01em] text-cream">
          {step.title}
        </h3>
        <p className="mt-4 text-base font-light leading-relaxed text-cream/60 sm:text-lg">{step.body}</p>
      </Reveal>
    </li>
  );
}
