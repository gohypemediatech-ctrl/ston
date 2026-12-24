"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import Image from "next/image";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { ArrowUpRight } from "lucide-react";
import { MARBLE_LISTINGS, type MarbleListing } from "@/data/marbles";
import { SPACES, WHY_STON } from "@/data/site";
import {
  EASE_EXPO,
  EASE_IN_OUT,
  EASE_SILK,
  Parallax,
  ParallaxImage,
  Reveal,
  SPRING_SCROLL,
  SplitReveal,
  StonButton,
  TiltCard,
} from "@/components/fx";

export interface WhyStonSectionProps {
  onSelectListing: (listing: MarbleListing) => void;
}

type Audience = (typeof WHY_STON.audiences)[number];
type Benefit = Audience["benefits"][number];
type Space = (typeof SPACES)[number];

const GOLD = "#c2a271";
const PAPER = "#fbf8f3";

/** Bronze → gold → plum accent that stays legible on a light (paper) ground. */
const ACCENT_LIGHT =
  "pr-[0.06em] pb-[0.24em] -mb-[0.24em] bg-[linear-gradient(100deg,#6f5130_0%,#b89263_42%,#8c6b43_68%,#5b1f3a_100%)] bg-clip-text text-transparent";

/* ─────────────────────────────────────────────────────────────
   Media query (md and up) — drives the 3D "folding screen" arc
   ───────────────────────────────────────────────────────────── */
const MD_QUERY = "(min-width: 768px)";
function subscribeMd(cb: () => void) {
  const m = window.matchMedia(MD_QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
const getMd = () => window.matchMedia(MD_QUERY).matches;
const getMdServer = () => true;

/* ─────────────────────────────────────────────────────────────
   Thin-line icon set — 12 hand-drawn glyphs (48 × 48, stroke 1.25)
   ───────────────────────────────────────────────────────────── */
interface Shape {
  d?: string;
  c?: [number, number, number];
  gold?: boolean;
  dash?: string;
  fill?: "gold" | "ink" | "paper";
}

function rosette(cx: number, cy: number, outer: number, inner: number, n: number) {
  const pts: string[] = [];
  for (let k = 0; k < n * 2; k++) {
    const r = k % 2 === 0 ? outer : inner;
    const a = (Math.PI * k) / n - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(" L")} Z`;
}

const ICONS: Record<string, Shape[]> = {
  // Homeowners
  Discover: [
    { c: [24, 24, 18] },
    { d: "M24 6v3.5M24 38.5V42M6 24h3.5M38.5 24H42" },
    { d: "M17 31l5.2-8.8 3.6 3.6z" },
    { d: "M31 17l-5.2 8.8-3.6-3.6z", gold: true },
    { c: [24, 24, 1.4], fill: "paper" },
  ],
  Visualise: [
    { d: "M6 9h36v30H6z" },
    { d: "M6 9l11 8M42 9l-11 8M6 39l11-9M42 39l-11-9" },
    { d: "M17 17h14v13H17z", gold: true },
    { d: "M19.5 27c2.5-2.6 4.5.4 6.5-2.6s2.6-2.2 3.4-2", gold: true },
  ],
  Reserve: [
    { d: "M14 6h20M14 42h20" },
    { d: "M16 6c0 9 7 12 7 18s-7 9-7 18M32 6c0 9-7 12-7 18s7 9 7 18" },
    { d: "M19 14.5h10l-5 6.5z", gold: true },
    { d: "M24 22.5v9", gold: true, dash: "1.4 2.2" },
    { d: "M18.5 39.5c1.5-4 3.5-6 5.5-6s4 2 5.5 6", gold: true },
  ],
  Inspect: [
    { c: [20, 20, 12] },
    { d: "M28.8 28.8L41 41" },
    { d: "M32.6 37.4l4.8-4.8", gold: true },
    { d: "M10.5 22c3.5-3.5 6.5 2 10.5-3s6-3.5 8.5-2.5", gold: true },
  ],
  // Architects & Designers
  Match: [
    { d: "M8 18l16-8 16 8-16 8z" },
    { d: "M8 18v12l16 8 16-8V18" },
    { d: "M8 24l16 8 16-8M24 26v12" },
    { d: "M13.5 18.5c3-1.8 5.5 1.5 8.5-.5s5-3.5 8-2 3 .8 4.5.5", gold: true },
  ],
  Compare: [
    { d: "M6 10h36v28H6z" },
    { d: "M9 33c3-5 6-2 8-7s3-6 5-8" },
    { d: "M26.5 15c2 4 4 3 6 7s3 6 6.5 8", gold: true },
    { d: "M24 5v38", gold: true },
    { c: [24, 24, 3.4], gold: true, fill: "paper" },
  ],
  Verify: [
    { d: rosette(24, 24, 18, 15.6, 16) },
    { c: [24, 24, 11.5], gold: true },
    { d: "M18.5 24.5l4 4 7.5-8.5" },
  ],
  Plan: [
    { d: "M6 12l11-4 14 4 11-4v28l-11 4-14-4-11 4z" },
    { d: "M17 8v28M31 12v28" },
    { d: "M10 33c4-6 9-2 12-8s8-8 13-11", gold: true, dash: "2 2.4" },
    { c: [35, 14, 1.9], gold: true, fill: "gold" },
  ],
  // Vendors
  Showcase: [
    { d: "M7 7h34v34H7z" },
    { d: "M13 13h22v22H13z" },
    { d: "M7 7l6 6M41 7l-6 6M7 41l6-6M41 41l-6-6" },
    { d: "M15 31c3-4 5-1 8-6s5-5 10-8", gold: true },
  ],
  Reach: [
    { c: [29, 19, 12.5] },
    { c: [29, 19, 6.5] },
    { d: "M7 41L27.4 20.6", gold: true },
    { d: "M21.6 20.6h5.8v5.8", gold: true },
    { c: [29, 19, 1.6], gold: true, fill: "gold" },
  ],
  Join: [
    { d: "M24 24L9 11M24 24l14-16M24 24l17 8M24 24L12 38M24 24l6 18M38 8l3 24M12 38l18 4" },
    { c: [9, 11, 2.8], fill: "paper" },
    { c: [38, 8, 2.8], fill: "paper" },
    { c: [41, 32, 2.8], fill: "paper" },
    { c: [12, 38, 2.8], fill: "paper" },
    { c: [30, 42, 2.8], fill: "paper" },
    { c: [24, 24, 4.6], gold: true, fill: "paper" },
  ],
  Respond: [
    {
      d: "M12 8h24a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H21l-8 7v-7h-1a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z",
    },
    { c: [17, 20, 1.5], gold: true, fill: "gold" },
    { c: [24, 20, 1.5], gold: true, fill: "gold" },
    { c: [31, 20, 1.5], gold: true, fill: "gold" },
  ],
};

const FALLBACK_ICON: Shape[] = [{ c: [24, 24, 16] }, { c: [24, 24, 3], gold: true }];

const drawV: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: (d: number) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 1.3, delay: d, ease: EASE_SILK },
      opacity: { duration: 0.2, delay: d },
    },
  }),
};

const fadeV: Variants = {
  hidden: { opacity: 0 },
  show: (d: number) => ({
    opacity: 1,
    transition: { duration: 0.6, delay: d + 0.35, ease: EASE_EXPO },
  }),
};

function LineIcon({
  name,
  animated,
  delay = 0,
}: {
  name: string;
  animated: boolean;
  delay?: number;
}) {
  const reduce = useReducedMotionSafe();
  const shapes = ICONS[name] ?? FALLBACK_ICON;
  const live = animated && !reduce;

  return (
    <motion.svg
      viewBox="0 0 48 48"
      width={48}
      height={48}
      fill="none"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0 text-ink"
      initial={live ? "hidden" : false}
      whileInView={live ? "show" : undefined}
      viewport={{ once: true, amount: 0.5 }}
    >
      {shapes.map((s, k) => {
        const stroke = s.gold ? GOLD : "currentColor";
        const fill =
          s.fill === "gold"
            ? GOLD
            : s.fill === "paper"
              ? PAPER
              : s.fill === "ink"
                ? "currentColor"
                : "none";
        const variants = s.dash || s.fill === "gold" ? fadeV : drawV;
        const common = {
          stroke,
          fill,
          strokeDasharray: s.dash,
          variants: live ? variants : undefined,
          custom: delay + k * 0.08,
        };
        return s.c ? (
          <motion.circle key={k} cx={s.c[0]} cy={s.c[1]} r={s.c[2]} {...common} />
        ) : (
          <motion.path key={k} d={s.d} {...common} />
        );
      })}
    </motion.svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Benefit tile — a stone tile that turns over on audience change
   ───────────────────────────────────────────────────────────── */
const TILE_VEINS: string[][] = [
  ["M-5 84 C 18 70, 32 88, 54 68 S 86 50, 105 40", "M54 68 C 62 74, 70 72, 78 80"],
  ["M-5 34 C 20 46, 38 26, 60 46 S 88 76, 105 70", "M60 46 C 66 38, 74 40, 82 30"],
  ["M-5 92 C 24 76, 44 96, 66 72 S 92 58, 105 26", "M66 72 C 70 82, 80 84, 88 94"],
  ["M-5 58 C 16 42, 40 66, 58 44 S 90 26, 105 50", "M30 52 C 34 62, 44 66, 46 78"],
];

const SHADOW_REST = "0px 0px 0px -20px rgba(14,13,12,0)";
const SHADOW_LIFT = "0px 38px 60px -26px rgba(14,13,12,0.42)";

function TileContent({
  benefit,
  index,
  animated,
}: {
  benefit: Benefit;
  index: number;
  animated: boolean;
}) {
  return (
    <div className="flex h-full flex-col p-7 sm:p-9 xl:p-10">
      <div className="flex items-start justify-between">
        <LineIcon name={benefit.title} animated={animated} delay={0.42 + index * 0.09} />
        <span className="font-display text-[22px] font-light leading-none text-ink/25">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <h3 className="mt-10 font-sans text-[13px] font-semibold uppercase tracking-[0.28em] text-ink sm:mt-12">
        {benefit.title}
      </h3>
      <p className="mt-2 font-display text-[26px] font-light leading-[1.1] text-ink/80">
        {benefit.sub}
      </p>
      <p className="mt-5 text-[15px] font-light leading-relaxed text-ink/60">{benefit.body}</p>
      <span aria-hidden="true" className="mt-auto block pt-8">
        <span className="block h-px w-16 origin-left scale-x-50 bg-gold transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
      </span>
    </div>
  );
}

function TileFace({
  audience,
  index,
  visible,
  back,
  shade,
}: {
  audience: Audience;
  index: number;
  visible: boolean;
  back?: boolean;
  shade: MotionValue<number>;
}) {
  const benefit = audience.benefits[index];
  return (
    <div
      aria-hidden={!visible}
      className="backface-hidden absolute inset-0 overflow-hidden bg-paper"
      style={back ? { transform: "rotateY(180deg)" } : undefined}
    >
      {/* Faint polished-stone sheen on the tile face */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(145deg,rgba(255,255,255,0.6)_0%,rgba(255,255,255,0)_40%,rgba(230,221,208,0.22)_100%)]"
      />
      {/* A hairline gold vein — each side of each tile is cut differently */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        {TILE_VEINS[(index + (back ? 2 : 0)) % TILE_VEINS.length].map((d, k) => (
          <path
            key={k}
            d={d}
            stroke={GOLD}
            strokeOpacity={k === 0 ? 0.3 : 0.16}
            strokeWidth={k === 0 ? 1 : 0.75}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      {benefit && (
        <div className="relative h-full">
          <TileContent
            key={`${audience.id}-${index}`}
            benefit={benefit}
            index={index}
            animated
          />
        </div>
      )}
      {/* Turning shade — darkens as the tile goes edge-on */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-ink"
        style={{ opacity: shade }}
      />
    </div>
  );
}

function BenefitTile({
  index,
  flip,
  front,
  back,
  reduce,
}: {
  index: number;
  flip: number;
  front: Audience;
  back: Audience;
  reduce: boolean;
}) {
  const rotateY = useMotionValue(flip * 180);
  const rotateX = useMotionValue(0);
  const z = useMotionValue(0);
  const shade = useTransform(rotateY, (r) =>
    Math.min(0.42, Math.abs(Math.sin((r * Math.PI) / 180)) * 0.42)
  );
  const delay = index * 0.085;
  const frontVisible = flip % 2 === 0;

  useEffect(() => {
    const target = flip * 180;
    if (reduce) {
      rotateY.jump(target);
      return;
    }
    if (rotateY.get() === target) return;
    const a = animate(rotateY, target, {
      type: "spring",
      stiffness: 70,
      damping: 14,
      mass: 1.1,
      delay,
    });
    const b = animate(z, [null, 90, 0], {
      duration: 1.05,
      delay,
      ease: EASE_IN_OUT,
      times: [0, 0.42, 1],
    });
    const c = animate(rotateX, [null, -9, 0], {
      duration: 1.05,
      delay,
      ease: EASE_IN_OUT,
    });
    return () => {
      a.stop();
      b.stop();
      c.stop();
    };
  }, [flip, reduce, delay, rotateY, rotateX, z]);

  return (
    <div
      className="group relative border-b border-r border-ink/10 bg-[#efe8dc] hover:z-10"
      style={{ perspective: 1300 }}
    >
      {/* The tile's bed — only visible while a tile is lifted or turning */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 shadow-[inset_0_2px_18px_rgba(14,13,12,0.12)]"
      />
      <motion.div
        className="preserve-3d relative h-full"
        initial={reduce ? { opacity: 0 } : { opacity: 0, z: -280, rotateX: 38, y: 60 }}
        whileInView={{ opacity: 1, z: 0, rotateX: 0, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.4, delay: 0.08 + index * 0.1, ease: EASE_EXPO }}
        style={{ transformOrigin: "50% 100%" }}
      >
        <motion.div
          className="preserve-3d relative h-full"
          initial={{ boxShadow: SHADOW_REST }}
          whileHover={reduce ? undefined : { z: 30, boxShadow: SHADOW_LIFT }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
        >
          <motion.div className="preserve-3d relative h-full" style={{ rotateY, rotateX, z }}>
            {/* Invisible sizer: reserves the tallest content of this slot across audiences */}
            <div aria-hidden="true" className="invisible grid">
              {WHY_STON.audiences.map((a) =>
                a.benefits[index] ? (
                  <div key={a.id} className="[grid-area:1/1]">
                    <TileContent benefit={a.benefits[index]} index={index} animated={false} />
                  </div>
                ) : null
              )}
            </div>
            <TileFace audience={front} index={index} visible={frontVisible} shade={shade} />
            <TileFace audience={back} index={index} visible={!frontVisible} back shade={shade} />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Part 1 — "Why STON" audience switcher
   ───────────────────────────────────────────────────────────── */
const FLOATERS = [
  {
    src: "/images/marble-kitchen.jpg",
    pos: "left-[1.5%] top-[6%] w-[132px]",
    speed: 0.16,
    rotate: 5,
    tilt: "rotateY(24deg) rotateX(12deg) rotateZ(-7deg)",
    far: false,
  },
  {
    src: "/images/editorial-green-onyx.jpg",
    pos: "right-[2%] top-[34%] w-[116px]",
    speed: -0.2,
    rotate: -7,
    tilt: "rotateY(-26deg) rotateX(10deg) rotateZ(8deg)",
    far: false,
  },
  {
    src: "/images/marble-travertine.jpg",
    pos: "left-[9.5%] top-[64%] w-[62px]",
    speed: 0.42,
    rotate: 14,
    tilt: "rotateY(30deg) rotateX(-14deg) rotateZ(10deg)",
    far: true,
  },
  {
    src: "/images/editorial-nero.jpg",
    pos: "right-[10.5%] top-[-2%] w-[56px]",
    speed: 0.48,
    rotate: -12,
    tilt: "rotateY(-30deg) rotateX(16deg) rotateZ(-12deg)",
    far: true,
  },
];

function AudienceSwitcher() {
  const reduce = useReducedMotionSafe();
  const audiences = WHY_STON.audiences;
  const [state, setState] = useState({ active: 0, prev: 0, flip: 0 });
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = useCallback((i: number) => {
    setState((s) => (s.active === i ? s : { active: i, prev: s.active, flip: s.flip + 1 }));
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = audiences.length;
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % n;
    else if (e.key === "ArrowLeft") next = (i - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  };

  const active = audiences[state.active];
  const prev = audiences[state.prev];
  const evenFlip = state.flip % 2 === 0;
  const front = evenFlip ? active : prev;
  const back = evenFlip ? prev : active;
  const slots = Math.max(...audiences.map((a) => a.benefits.length));

  return (
    <div className="relative">
      {/* Floating stone samples drifting at different depths (wide screens only) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden min-[1360px]:block">
        {FLOATERS.map((f) => (
          <Parallax key={f.src} speed={f.speed} rotate={f.rotate} className={`absolute ${f.pos}`}>
            <div style={{ perspective: 900 }}>
              <div
                className={`relative aspect-[4/5] overflow-hidden rounded-[4px] ring-1 ring-white/50 ${
                  f.far
                    ? "opacity-70 blur-[1.5px] shadow-[0_18px_30px_-16px_rgba(14,13,12,0.45)]"
                    : "shadow-[0_44px_70px_-30px_rgba(14,13,12,0.55)]"
                }`}
                style={{ transform: f.tilt }}
              >
                <Image src={f.src} alt="" fill sizes="140px" className="object-cover" />
                <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.35),transparent_45%,rgba(14,13,12,0.18))]" />
              </div>
            </div>
          </Parallax>
        ))}
      </div>

      <div className="relative z-10 mx-auto flex max-w-[62rem] flex-col items-center text-center">
        <Reveal y={16}>
          <div className="flex items-center gap-4 text-ink/60">
            <span className="eyebrow">{WHY_STON.eyebrow}</span>
          </div>
        </Reveal>

        <SplitReveal
          text={WHY_STON.title}
          accentWords={[4]}
          accentClassName={ACCENT_LIGHT}
          className="text-balance mt-7 font-display text-[clamp(2.35rem,4.3vw,4.3rem)] font-light leading-[0.95] tracking-[-0.02em] text-ink"
        />

        <Reveal delay={0.15} y={24}>
          <p className="mx-auto mt-7 max-w-xl text-base font-light leading-relaxed text-ink/65 sm:text-lg">
            {WHY_STON.body}
          </p>
        </Reveal>

        <Reveal delay={0.25} y={24} className="mt-10 sm:mt-12">
          <div
            role="tablist"
            aria-label="Choose who STON is for"
            className="relative inline-flex items-center rounded-full border border-ink/10 bg-white/80 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_18px_40px_-28px_rgba(14,13,12,0.45)]"
          >
            {audiences.map((a, i) => {
              const selected = i === state.active;
              return (
                <button
                  key={a.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`why-tab-${a.id}`}
                  aria-selected={selected}
                  aria-controls="why-panel"
                  aria-label={a.label}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={`relative h-11 rounded-full px-3.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:h-12 sm:px-7 sm:tracking-[0.2em] ${
                    selected ? "text-cream" : "text-ink/60 hover:text-ink"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="why-ston-audience-pill"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-ink shadow-[0_12px_28px_-12px_rgba(14,13,12,0.7)]"
                      transition={
                        reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 34 }
                      }
                    />
                  )}
                  <span className="relative z-10 whitespace-nowrap">
                    {a.id === "designers" ? (
                      <>
                        <span className="hidden sm:inline">{a.label}</span>
                        <span className="sm:hidden">Designers</span>
                      </>
                    ) : (
                      a.label
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Mobile caption — full audience name, since the tab label is shortened */}
        <div className="relative mt-5 h-7 w-full overflow-hidden sm:hidden" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={active.id}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE_EXPO }}
              className="absolute inset-x-0 font-display text-xl font-light text-ink/60"
            >
              For {active.label}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      <div
        role="tabpanel"
        id="why-panel"
        aria-labelledby={`why-tab-${active.id}`}
        tabIndex={0}
        className="relative z-10 mt-10 grid grid-cols-1 border-l border-t border-ink/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:mt-20 sm:grid-cols-2 lg:grid-cols-4"
      >
        {Array.from({ length: slots }, (_, i) => (
          <BenefitTile
            key={i}
            index={i}
            flip={state.flip}
            front={front}
            back={back}
            reduce={reduce}
          />
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Part 2 — "Stone in the space": room cards with hotspots
   ───────────────────────────────────────────────────────────── */
const CARD_DEPTH = [
  { rotateY: 22, z: -200, speed: 0.05, offset: "" },
  { rotateY: 0, z: -90, speed: -0.07, offset: "md:mt-24" },
  { rotateY: -22, z: -200, speed: 0.11, offset: "" },
];

function SpaceCard({
  space,
  listing,
  index,
  progress,
  arc,
  reduce,
  onSelectListing,
}: {
  space: Space;
  listing: MarbleListing | undefined;
  index: number;
  progress: MotionValue<number>;
  arc: boolean;
  reduce: boolean;
  onSelectListing: (listing: MarbleListing) => void;
}) {
  const depth = CARD_DEPTH[index % CARD_DEPTH.length];
  const distance = depth.speed * 400;
  const y = useTransform(progress, [0, 1], [distance, -distance]);
  const yMobile = useTransform(progress, [0, 1], [distance * 0.4, -distance * 0.4]);
  const rotateY = useTransform(progress, [0.04, 0.42], [depth.rotateY, 0]);
  const z = useTransform(progress, [0.04, 0.42], [depth.z, 0]);
  const open = listing ? () => onSelectListing(listing) : undefined;
  const { x: hx, y: hy } = space.hotspot;

  return (
    <motion.div
      className={`relative ${depth.offset}`}
      data-cursor={listing ? "View" : undefined}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1.3, delay: index * 0.12, ease: EASE_EXPO }}
    >
      <motion.div
        style={
          reduce
            ? undefined
            : arc
              ? { y, rotateY, z }
              : { y: yMobile }
        }
      >
        <TiltCard
          max={7}
          hoverScale={1.015}
          onClick={open}
          className={`${listing ? "cursor-pointer" : ""} [&>div:last-child]:rounded-[20px]`}
        >
          <ParallaxImage
            src={space.image}
            alt={space.alt}
            strength={0.1}
            sizes="(min-width: 768px) 40vw, 100vw"
            className="aspect-[4/5] rounded-[20px] shadow-[0_50px_80px_-40px_rgba(14,13,12,0.55)] [isolation:isolate] md:aspect-[3/4]"
          />

          {/* Legibility veil + index label */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 rounded-t-[20px] bg-gradient-to-b from-ink/50 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-5 top-5 flex items-center gap-3 text-paper sm:left-6 sm:top-6"
            style={{ transform: "translateZ(40px)" }}
          >
            <span className="eyebrow">{String(index + 1).padStart(2, "0")}</span>
            <span className="eyebrow text-paper/85">{space.room}</span>
          </div>

          {/* Pulsing hotspot */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute flex h-11 w-11 items-center justify-center"
            style={{ left: `${hx}%`, top: `${hy}%`, transform: "translate(-50%, -50%) translateZ(28px)" }}
          >
            <span className="animate-pulse-ring absolute inset-1.5 rounded-full bg-rose/70" />
            <span className="absolute inset-2.5 rounded-full border border-paper/90 bg-rose/25" />
            <span className="relative h-2.5 w-2.5 rounded-full bg-rose shadow-[0_0_0_3px_rgba(251,248,243,0.95)]" />
          </span>
          {/* Leader line from hotspot to chip */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute w-px bg-gradient-to-b from-paper to-paper/0"
            style={{
              left: `${hx}%`,
              top: `calc(${hy}% + 12px)`,
              height: 30,
              transform: "translateZ(28px)",
            }}
          />

          {/* Floating label chip — pops out in depth */}
          {listing && (
            <div
              className="pointer-events-none absolute inset-x-3 flex justify-center"
              style={{ top: `calc(${hy}% + 40px)`, transform: "translateZ(60px)" }}
            >
              <motion.div
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 1, delay: 0.45 + index * 0.12, ease: EASE_EXPO }}
                className="max-w-full"
              >
                <motion.button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectListing(listing);
                  }}
                  aria-label={`View ${space.stone}, ${space.finish} — ${space.room}`}
                  animate={reduce ? undefined : { y: [0, -6, 0] }}
                  transition={{
                    duration: 5.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: index * 0.7,
                  }}
                  className="group/chip pointer-events-auto flex max-w-full items-center gap-3 rounded-2xl border border-white/80 bg-white/95 p-2 pr-3 text-left shadow-[0_30px_50px_-20px_rgba(14,13,12,0.6),0_2px_6px_rgba(14,13,12,0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full ring-1 ring-ink/10">
                    <Image
                      src={listing.image}
                      alt=""
                      fill
                      sizes="48px"
                      className="scale-[1.7] object-cover"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="eyebrow block text-[#8c6b43]">{space.room}</span>
                    <span className="mt-1 block font-display text-[19px] leading-[1.1] text-ink">
                      {space.stone}
                    </span>
                    <span className="mt-0.5 block text-[12px] text-ink/55 md:hidden lg:block">
                      {space.finish}
                    </span>
                  </span>
                  <span className="ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-cream transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/chip:rotate-45 md:hidden lg:flex">
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
                  </span>
                </motion.button>
              </motion.div>
            </div>
          )}
        </TiltCard>
      </motion.div>
    </motion.div>
  );
}

function StoneInSpace({ onSelectListing }: WhyStonSectionProps) {
  const reduce = useReducedMotionSafe();
  const isMd = useSyncExternalStore(subscribeMd, getMd, getMdServer);
  const rowRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ["start end", "end start"],
  });
  const progress = useSpring(scrollYProgress, SPRING_SCROLL);
  const textX = useTransform(progress, [0, 1], ["4%", "-34%"]);
  const rooms = SPACES.map((s) => s.room).join("  ·  ");

  return (
    <div className="relative mt-32 sm:mt-44">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Reveal y={16}>
            <div className="flex items-center gap-4 text-ink/60">
              <span className="eyebrow">Stone in the space</span>
            </div>
          </Reveal>
          <SplitReveal
            as="h3"
            text="See it where it lives."
            accentWords={[4]}
            accentClassName={ACCENT_LIGHT}
            className="mt-6 font-display text-[clamp(2.1rem,3.6vw,3.4rem)] font-light leading-[0.95] tracking-[-0.02em] text-ink"
          />
        </div>
        <Reveal delay={0.15} y={20}>
          <p className="max-w-sm text-[15px] font-light leading-relaxed text-ink/60 md:pb-2 md:text-right">
            Three rooms, three stones. Tap a marker to open the lot.
          </p>
        </Reveal>
      </div>

      <div ref={rowRef} className="relative mt-14 sm:mt-20">
        {/* Giant outlined room names drifting behind the cards */}
        <motion.p
          aria-hidden="true"
          style={reduce ? undefined : { x: textX }}
          className="text-outline-ink pointer-events-none absolute left-0 top-[34%] whitespace-nowrap font-display text-[clamp(6rem,15vw,15rem)] font-light leading-none opacity-80"
        >
          {rooms}
        </motion.p>

        <div
          className="relative grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-5 lg:gap-8"
          style={{ perspective: 1600 }}
        >
          {SPACES.map((space, i) => (
            <SpaceCard
              key={space.room}
              space={space}
              listing={MARBLE_LISTINGS.find((l) => l.id === space.listingId)}
              index={i}
              progress={progress}
              arc={isMd && !reduce}
              reduce={reduce}
              onSelectListing={onSelectListing}
            />
          ))}
        </div>
      </div>

      <Reveal className="mt-20 flex justify-center sm:mt-28" y={24}>
        <StonButton variant="ink" href="#gallery" size="lg">
          Enter the Gallery
        </StonButton>
      </Reveal>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Section
   ───────────────────────────────────────────────────────────── */
export function WhyStonSection({ onSelectListing }: WhyStonSectionProps) {
  return (
    <section id="why" className="relative overflow-hidden bg-paper py-24 sm:py-32 lg:py-36 text-ink">
      {/* Ambient light + drifting gold veins (background depth layer) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[900px] bg-[radial-gradient(60%_50%_at_50%_0%,rgba(194,162,113,0.14),transparent_70%)]"
      />
      <Parallax
        speed={0.18}
        className="pointer-events-none absolute inset-x-0 top-[14%] h-[520px]"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="h-full w-full"
          fill="none"
        >
          <path
            d="M-40 380 C 220 260, 420 470, 720 330 S 1180 120, 1480 240"
            stroke={GOLD}
            strokeOpacity="0.35"
            strokeWidth="1"
          />
          <path
            d="M-40 420 C 260 330, 520 500, 820 380 S 1240 220, 1480 300"
            stroke={GOLD}
            strokeOpacity="0.18"
            strokeWidth="0.75"
          />
        </svg>
      </Parallax>

      <div className="site-container relative">
        <AudienceSwitcher />
        <StoneInSpace onSelectListing={onSelectListing} />
      </div>
    </section>
  );
}
