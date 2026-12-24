"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { ArrowUpRight } from "lucide-react";
import { EASE_EXPO, SPRING_SOFT, SplitReveal, StonButton } from "@/components/fx";
import { BRAND, GALLERY, LOT_DEFINITION } from "@/data/site";
import {
  MARBLE_CATEGORIES,
  MARBLE_LISTINGS,
  type MarbleListing,
} from "@/data/marbles";

export interface GalleryCorridorProps {
  onSelectListing: (listing: MarbleListing) => void;
}

/* ─────────────────────────────────────────────────────────────
   Exhibits — listings (clickable) interleaved with editorial slabs
   ───────────────────────────────────────────────────────────── */

type Shape = "land" | "port";

interface Exhibit {
  key: string;
  name: string;
  material: string;
  detail: string;
  price?: string;
  image: string;
  alt: string;
  shape: Shape;
  objectPosition?: string;
  listing?: MarbleListing;
}

const inr = (n: number) => `₹${n.toLocaleString("en-IN")} / sq.ft`;

function fromListing(
  id: string,
  material: string,
  image?: string,
  shape: Shape = "land",
  objectPosition?: string
): Exhibit | null {
  const l = MARBLE_LISTINGS.find((x) => x.id === id);
  if (!l) return null;
  return {
    key: l.id,
    name: l.name,
    material,
    detail: l.origin,
    price: inr(l.pricePerSqFt),
    image: image ?? l.image,
    alt: `${l.name} — ${l.finish.toLowerCase()} natural stone from ${l.origin}`,
    shape,
    objectPosition,
    listing: l,
  };
}

function fromCategory(
  id: string,
  material: string,
  image: string,
  shape: Shape = "land",
  objectPosition?: string,
  name?: string
): Exhibit | null {
  const c = MARBLE_CATEGORIES.find((x) => x.id === id);
  if (!c) return null;
  return {
    key: `cat-${c.id}`,
    name: name ?? c.name,
    material,
    detail: c.subtitle,
    price: c.priceRange,
    image,
    alt: `${name ?? c.name} — ${c.subtitle}`,
    shape,
    objectPosition,
  };
}

const EXHIBITS: Exhibit[] = [
  fromListing("statuario-venato", "Marble"),
  fromCategory("emerald-green-onyx", "Onyx", "/images/editorial-green-onyx.jpg", "land", "55% 50%"),
  fromListing("nero-marquina-gold", "Dark marble", undefined, "land", "45% 50%"),
  fromListing("roman-travertine-beige", "Travertine"),
  fromCategory(
    "makrana-raw-blocks",
    "Raw blocks",
    "/images/editorial-raw-blocks.jpg",
    "land",
    "50% 60%",
    "Makrana Heritage Blocks"
  ),
  fromListing("makrana-albeta-pure", "Indian marble", "/images/arrival-makrana-albeta.jpg", "port", "50% 60%"),
  fromCategory("quarry-terrace-lots", "Bookmatched", "/images/arrival-statuario-vanity.jpg", "port", "50% 40%"),
  fromListing("bianco-carrara-c", "Marble"),
  {
    key: "quarry",
    name: "The quarry face",
    material: "Quarry",
    detail: BRAND.footerTagline,
    image: "/images/quarry-banner.jpg",
    alt: "Terraced white marble quarry under a clear sky",
    shape: "land",
    objectPosition: "50% 55%",
  },
  fromListing("italian-botticino-classico", "Marble"),
].filter((e): e is Exhibit => e !== null);

/* ─────────────────────────────────────────────────────────────
   Corridor geometry (world px on Z, vh/vw for X/Y)
   ───────────────────────────────────────────────────────────── */

const FIRST = 900; // depth of the first slab
const GAP = 600; // depth between slabs (alternating walls)
const depthOf = (i: number) => FIRST + i * GAP;
const LAST = depthOf(EXHIBITS.length - 1);
const END_SLAB = LAST + 1000;
const CAM_END = END_SLAB - 220;
const NEAR = 700; // floor/walls extend this far towards the viewer
const FAR = END_SLAB + 700; // …and this far into the hall
const LEN = NEAR + FAR;
const ZC = (NEAR - FAR) / 2;

const WALL_X = 45; // vw
const FLOOR_Y = 38; // vh below centre
const CEIL_Y = -50; // vh
const HALL_H = FLOOR_Y - CEIL_Y; // vh
const SLAB_BOTTOM = 26; // vh
const PLAQUE_GAP = FLOOR_Y - SLAB_BOTTOM; // vh
const SIZE: Record<Shape, { w: number; h: number }> = {
  land: { w: 64, h: 46 },
  port: { w: 42, h: 56 },
};

/** A slab is "current" when it is this far ahead of the camera. */
const ACTIVE_AHEAD = 450;
/** Depths of the arch frames you walk through (in the gaps between slabs). */
const PORTALS = [1200, 2400, 3600, 4800, 6000];

const pad = (n: number) => String(n).padStart(2, "0");

/* ─────────────────────────────────────────────────────────────
   Mode switch: true 3D corridor on large pointer devices,
   coverflow carousel on touch / small screens / reduced motion.
   ───────────────────────────────────────────────────────────── */

const LG = "(min-width: 1024px)";
const COARSE = "(pointer: coarse)";

function subscribeMode(cb: () => void) {
  const a = window.matchMedia(LG);
  const b = window.matchMedia(COARSE);
  a.addEventListener("change", cb);
  b.addEventListener("change", cb);
  return () => {
    a.removeEventListener("change", cb);
    b.removeEventListener("change", cb);
  };
}
const getMode = () =>
  window.matchMedia(LG).matches && !window.matchMedia(COARSE).matches;

function useCorridorMode() {
  return useSyncExternalStore(subscribeMode, getMode, () => false);
}

export function GalleryCorridor({ onSelectListing }: GalleryCorridorProps) {
  const corridor = useCorridorMode();
  const reduce = useReducedMotionSafe();
  if (corridor && !reduce) return <Corridor onSelectListing={onSelectListing} />;
  return <Coverflow onSelectListing={onSelectListing} flat={Boolean(reduce)} />;
}

/* ═════════════════════════════════════════════════════════════
   DESKTOP — CSS-3D walk-through hall
   ═════════════════════════════════════════════════════════════ */

function Corridor({ onSelectListing }: GalleryCorridorProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const rawZ = useTransform(scrollYProgress, [0, 1], [0, CAM_END]);
  const camZ = useSpring(rawZ, { stiffness: 70, damping: 22, mass: 0.6 });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 26 });

  // Subtle head-look that follows the cursor.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, SPRING_SOFT);
  const smy = useSpring(my, SPRING_SOFT);
  const lookY = useTransform(smx, [-0.5, 0.5], [-4, 4]);
  const lookX = useTransform(smy, [-0.5, 0.5], [3, -3]);

  const [active, setActive] = useState(0);
  useMotionValueEvent(camZ, "change", (v) => {
    let idx = 0;
    let best = Infinity;
    for (let i = 0; i < EXHIBITS.length; i++) {
      const d = Math.abs(depthOf(i) - v - ACTIVE_AHEAD);
      if (d < best) {
        best = d;
        idx = i;
      }
    }
    if (v > LAST + 250) idx = EXHIBITS.length;
    setActive((p) => (p === idx ? p : idx));
  });

  /** Keyboard users: walk the camera to the focused slab. */
  const walkTo = useCallback((depth: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    const z = Math.min(CAM_END, Math.max(0, depth));
    const y = top + (z / CAM_END) * travel;
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  }, []);

  const current = EXHIBITS[active];

  return (
    <section
      ref={sectionRef}
      id="gallery"
      aria-label={GALLERY.title}
      className="relative h-[520vh] overflow-x-clip bg-ink text-cream"
    >
      <div
        className="sticky top-0 h-screen w-full overflow-hidden"
        style={{ perspective: "1000px", perspectiveOrigin: "50% 45%" }}
        onPointerMove={(e) => {
          if (e.pointerType === "touch") return;
          mx.set(e.clientX / window.innerWidth - 0.5);
          my.set(e.clientY / window.innerHeight - 0.5);
        }}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
        }}
      >
        {/* Warm light bleeding from the end of the hall */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 40% 34% at 50% 45%, rgba(194,162,113,0.10), transparent 70%)",
          }}
        />

        {/* Look rig → camera dolly world */}
        <motion.div
          className="preserve-3d pointer-events-none absolute inset-0"
          style={{ rotateX: lookX, rotateY: lookY, transformOrigin: "50% 45%" }}
        >
          <motion.div
            className="preserve-3d absolute inset-0 will-change-transform"
            style={{ z: camZ }}
          >
            <Floor />
            <Ceiling />
            <Wall side={-1} />
            <Wall side={1} />
            <EndWall />
            {PORTALS.map((d) => (
              <Portal key={d} depth={d} camZ={camZ} />
            ))}
            <EndSlab camZ={camZ} />
            <Intro camZ={camZ} />
            {EXHIBITS.map((ex, i) => (
              <Panel
                key={ex.key}
                ex={ex}
                index={i}
                camZ={camZ}
                onSelect={onSelectListing}
                onWalk={walkTo}
              />
            ))}
          </motion.div>
        </motion.div>

        {/* Lens vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 70% at 50% 45%, transparent 55%, rgba(14,13,12,0.75) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-ink via-ink/70 to-transparent"
        />

        {/* HUD */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
          <div className="site-container flex items-end justify-between gap-10 pb-9">
            <div className="min-w-0 w-[34%]" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                  transition={{ duration: 0.35, ease: EASE_EXPO }}
                >
                  <p className="eyebrow flex items-center gap-3 text-gold">
                    {current
                      ? `Hall ${pad(active + 1)} — ${current.material}`
                      : "End of the hall"}
                  </p>
                  <p className="mt-2 truncate font-display text-[1.7rem] font-light leading-tight text-cream">
                    {current ? current.name : GALLERY.cta}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="w-[32%] max-w-md">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.28em] text-cream/45">
                <span>Entrance</span>
                <span className="tabular-nums text-cream/70">
                  {pad(Math.min(active + 1, EXHIBITS.length))} / {pad(EXHIBITS.length)}
                </span>
              </div>
              <div className="relative mt-3 h-px w-full bg-white/15">
                <motion.div
                  className="absolute inset-0 origin-left bg-gradient-to-r from-gold-soft to-gold"
                  style={{ scaleX: progress }}
                />
                {EXHIBITS.map((ex, i) => (
                  <span
                    key={ex.key}
                    aria-hidden="true"
                    className={`absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-500 ${
                      i <= active ? "bg-gold" : "bg-white/25"
                    }`}
                    style={{ left: `${((depthOf(i) - ACTIVE_AHEAD) / CAM_END) * 100}%` }}
                  />
                ))}
              </div>
            </div>

            <div className="flex w-[22%] items-center justify-end gap-4 text-[11px] uppercase tracking-[0.28em] text-cream/50">
              <span>Scroll to walk</span>
              <span className="relative h-10 w-px overflow-hidden bg-white/15">
                <span className="animate-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-gold" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Architecture ─────────────────────────────────────────── */

function Floor() {
  return (
    <div
      aria-hidden="true"
      className="absolute left-1/2 top-1/2"
      style={{
        width: "100vw",
        height: LEN,
        marginLeft: "-50vw",
        marginTop: -LEN / 2,
        transform: `translate3d(0px, ${FLOOR_Y}vh, ${ZC}px) rotateX(90deg)`,
        background: [
          "linear-gradient(to bottom, rgba(14,13,12,0.95) 0%, rgba(14,13,12,0) 30%)",
          "linear-gradient(to right, transparent 44%, rgba(255,255,255,0.07) 50%, transparent 56%)",
          "repeating-linear-gradient(to bottom, rgba(227,207,169,0.12) 0px, rgba(227,207,169,0.12) 2px, transparent 2px, transparent 300px)",
          "repeating-linear-gradient(to right, rgba(227,207,169,0.09) 0px, rgba(227,207,169,0.09) 2px, transparent 2px, transparent 12.5%)",
          "linear-gradient(to right, rgba(10,9,8,0.9), rgba(30,27,24,0.72) 50%, rgba(10,9,8,0.9))",
        ].join(","),
      }}
    >
      {/* LED strips where the walls meet the floor */}
      {[WALL_X, -WALL_X].map((x) => (
        <span
          key={x}
          className="absolute top-0 h-full w-[3px] bg-gold-soft/60"
          style={{
            left: `calc(50vw + ${x}vw - 1px)`,
            boxShadow: "0 0 18px 4px rgba(227,207,169,0.28)",
          }}
        />
      ))}
      {/* Light pools in front of every slab */}
      {EXHIBITS.map((ex, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        return (
          <span
            key={ex.key}
            className="absolute h-[900px] w-[44vw]"
            style={{
              top: FAR - depthOf(i) - 450,
              left: side < 0 ? "2vw" : "54vw",
              background:
                "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(227,207,169,0.16), transparent 70%)",
            }}
          />
        );
      })}
    </div>
  );
}

function Ceiling() {
  return (
    <div
      aria-hidden="true"
      className="absolute left-1/2 top-1/2"
      style={{
        width: "100vw",
        height: LEN,
        marginLeft: "-50vw",
        marginTop: -LEN / 2,
        transform: `translate3d(0px, ${CEIL_Y}vh, ${ZC}px) rotateX(90deg)`,
        background: [
          "linear-gradient(to bottom, rgba(14,13,12,1) 0%, rgba(14,13,12,0) 35%)",
          "repeating-linear-gradient(to bottom, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, transparent 2px, transparent 600px)",
          "linear-gradient(to right, #0b0a09, #15130f 50%, #0b0a09)",
        ].join(","),
      }}
    >
      {/* Central light strip */}
      <span
        className="absolute left-1/2 top-0 h-full w-[6px] -translate-x-1/2 bg-paper"
        style={{ boxShadow: "0 0 30px 8px rgba(255,255,255,0.35), 0 0 90px 30px rgba(227,207,169,0.12)" }}
      />
      {/* Side coves */}
      {[WALL_X - 4, -(WALL_X - 4)].map((x) => (
        <span
          key={x}
          className="absolute top-0 h-full w-[2px] bg-gold-soft/50"
          style={{
            left: `calc(50vw + ${x}vw)`,
            boxShadow: "0 0 14px 3px rgba(227,207,169,0.22)",
          }}
        />
      ))}
    </div>
  );
}

function Wall({ side }: { side: -1 | 1 }) {
  return (
    <div
      aria-hidden="true"
      className="absolute left-1/2 top-1/2"
      style={{
        width: LEN,
        height: `${HALL_H}vh`,
        marginLeft: -LEN / 2,
        marginTop: `${-HALL_H / 2}vh`,
        transform: `translate3d(${side * WALL_X}vw, ${(FLOOR_Y + CEIL_Y) / 2}vh, ${ZC}px) rotateY(${-side * 90}deg)`,
        background: [
          "linear-gradient(to bottom, rgba(14,13,12,0.85), rgba(14,13,12,0) 30%, rgba(14,13,12,0) 75%, rgba(14,13,12,0.6))",
          "repeating-linear-gradient(to right, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 600px)",
          "linear-gradient(to bottom, rgba(42,39,36,0.5), rgba(23,21,19,0.45))",
        ].join(","),
      }}
    >
      {/* Picture-light washes behind the slabs on this wall */}
      {EXHIBITS.map((ex, i) => {
        const s = i % 2 === 0 ? -1 : 1;
        if (s !== side) return null;
        const d = depthOf(i);
        const x = side < 0 ? d + NEAR : FAR - d;
        return (
          <span
            key={ex.key}
            className="absolute top-0 h-[80%] w-[900px] -translate-x-1/2"
            style={{
              left: x,
              background:
                "radial-gradient(ellipse 50% 60% at 50% 30%, rgba(227,207,169,0.14), transparent 70%)",
            }}
          />
        );
      })}
      <span
        className="absolute inset-x-0 bottom-0 h-[3px] bg-gold-soft/50"
        style={{ boxShadow: "0 0 18px 4px rgba(227,207,169,0.25)" }}
      />
    </div>
  );
}

function EndWall() {
  return (
    <div
      aria-hidden="true"
      className="absolute left-1/2 top-1/2"
      style={{
        width: `${WALL_X * 2}vw`,
        height: `${HALL_H}vh`,
        marginLeft: `${-WALL_X}vw`,
        marginTop: `${-HALL_H / 2}vh`,
        transform: `translate3d(0px, ${(FLOOR_Y + CEIL_Y) / 2}vh, ${-FAR}px)`,
        background:
          "radial-gradient(ellipse 45% 50% at 50% 52%, rgba(227,207,169,0.34), rgba(91,31,58,0.16) 45%, rgba(14,13,12,0.96) 80%), #0e0d0c",
      }}
    />
  );
}

/* ── Intro headline floating in the hall ──────────────────── */

function Intro({ camZ }: { camZ: MotionValue<number> }) {
  const opacity = useTransform(camZ, [0, 120, 650], [1, 1, 0]);
  return (
    <div
      className="absolute left-1/2 top-1/2 w-[min(1180px,82vw)]"
      style={{ transform: "translate(-50%, -58%) translateZ(-260px)" }}
    >
      <motion.div style={{ opacity }} className="relative isolate text-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-[10%] -inset-y-[30%] -z-10"
          style={{
            background:
              "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(14,13,12,0.82), rgba(14,13,12,0.45) 55%, transparent 75%)",
          }}
        />
        <p className="eyebrow flex items-center justify-center gap-4 text-gold">
          {GALLERY.eyebrow} · The STON hall
        </p>
        <SplitReveal
          as="h2"
          text={GALLERY.title}
          accentWords={[1]}
          className="mt-7 font-display text-[clamp(3.85rem,7vw,7.4rem)] font-light leading-[0.9] tracking-[-0.025em] text-cream"
        />
        <p className="mx-auto mt-9 max-w-xl text-[1.35rem] font-light leading-relaxed text-cream/70">
          {GALLERY.body}
        </p>
      </motion.div>
    </div>
  );
}

/* ── A hanging slab ───────────────────────────────────────── */

interface PanelProps {
  ex: Exhibit;
  index: number;
  camZ: MotionValue<number>;
  onSelect: (listing: MarbleListing) => void;
  onWalk: (depth: number) => void;
}

function Panel({ ex, index, camZ, onSelect, onWalk }: PanelProps) {
  const D = depthOf(index);
  const side = index % 2 === 0 ? -1 : 1;
  const { w, h } = SIZE[ex.shape];
  const reflectH = h * 0.62;

  // Fog: emerge from the dark, hold, then fade as you pass.
  const opacity = useTransform(
    camZ,
    [D - 4300, D - 2300, D + 120, D + 620],
    [0, 1, 1, 0]
  );
  const shade = useTransform(camZ, [D - 3000, D - 700], [0.72, 0]);
  const pointerEvents = useTransform(camZ, (v) =>
    v > D - 3200 && v < D + 260 ? "auto" : "none"
  );

  const x = `calc(${side * WALL_X}vw ${side < 0 ? "+" : "-"} 9vh)`;
  const listing = ex.listing;

  const handleFocus = (e: FocusEvent<HTMLButtonElement>) => {
    if (e.currentTarget.matches(":focus-visible")) onWalk(D - 950);
  };

  return (
    <div
      className="group absolute left-1/2 top-1/2 transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] [--lift:0px] hover:[--lift:56px] has-[:focus-visible]:[--lift:56px]"
      style={{
        width: `${w}vh`,
        height: `${h + PLAQUE_GAP * 2 + reflectH}vh`,
        marginLeft: `${-w / 2}vh`,
        marginTop: `${SLAB_BOTTOM - h}vh`,
        transform: `translate3d(${x}, 0px, ${-D}px) rotateY(${-side * 75}deg) translateZ(var(--lift))`,
      }}
    >
      <motion.div className="absolute inset-0" style={{ opacity, pointerEvents }}>
        {/* Slab */}
        <div
          className="absolute inset-x-0 top-0 overflow-hidden rounded-[3px] bg-graphite ring-1 ring-cream/15 transition-shadow duration-700 group-hover:ring-gold/60"
          style={{
            height: `${h}vh`,
            boxShadow:
              "0 0 0 1px rgba(14,13,12,0.6), 0 40px 90px -30px rgba(0,0,0,0.9), 0 0 120px -20px rgba(227,207,169,0.18)",
          }}
        >
          <Image
            src={ex.image}
            alt={ex.alt}
            fill
            sizes="40vw"
            className="object-cover transition-[transform,filter] duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] group-hover:brightness-110"
            style={{ objectPosition: ex.objectPosition ?? "50% 50%" }}
          />
          {/* polished gloss */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(115deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 68%, rgba(255,255,255,0.06) 100%)",
            }}
          />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-ink"
            style={{ opacity: shade }}
          />
          {listing && (
            <span className="absolute right-[2vh] top-[2vh] inline-flex items-center gap-2 rounded-full bg-white px-[1.8vh] py-[1vh] text-[length:max(11px,1.3vh)] font-medium uppercase tracking-[0.22em] text-ink opacity-0 transition-all duration-500 group-hover:opacity-100">
              View lot
              <ArrowUpRight className="h-[1.8vh] w-[1.8vh]" strokeWidth={1.6} aria-hidden="true" />
            </span>
          )}
        </div>

        {/* Plaque */}
        <div
          className="absolute inset-x-0 flex items-start gap-[1.6vh] border-t border-cream/15 pt-[1.6vh]"
          style={{ top: `${h + 1.6}vh` }}
        >
          <span className="font-display text-[4vh] font-light leading-[0.8] text-gold">
            {pad(index + 1)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-[1.4vh]">
              <p className="min-w-0 truncate text-[length:max(11px,1.2vh)] font-medium uppercase tracking-[0.3em] text-cream/50">
                {ex.material} · {ex.detail}
              </p>
              {ex.price && (
                <p className="shrink-0 text-[length:max(11px,1.4vh)] tracking-[0.06em] text-gold-soft">
                  {ex.price}
                </p>
              )}
            </div>
            <p className="mt-[0.7vh] whitespace-nowrap font-display text-[3.1vh] font-light leading-tight text-cream">
              {ex.name}
            </p>
          </div>
        </div>

        {/* Reflection in the polished floor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 overflow-hidden rounded-[3px]"
          style={{
            top: `${h + PLAQUE_GAP * 2}vh`,
            height: `${reflectH}vh`,
            maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 92%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 92%)",
          }}
        >
          <div
            className="absolute inset-x-0 top-0"
            style={{ height: `${h}vh`, transform: "scaleY(-1)" }}
          >
            <Image
              src={ex.image}
              alt=""
              fill
              sizes="40vw"
              className="object-cover"
              style={{ objectPosition: ex.objectPosition ?? "50% 50%" }}
            />
          </div>
        </div>

        {listing && (
          <button
            type="button"
            onClick={() => onSelect(listing)}
            onFocus={handleFocus}
            aria-label={`View lot: ${listing.name}, ${listing.origin}, ${inr(listing.pricePerSqFt)}`}
            className="absolute inset-x-0 top-0 cursor-pointer rounded-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
            style={{ height: `${h + PLAQUE_GAP - 1}vh` }}
          />
        )}
      </motion.div>
    </div>
  );
}

/* ── End of the hall: a slab facing the visitor ───────────── */

function EndSlab({ camZ }: { camZ: MotionValue<number> }) {
  const opacity = useTransform(camZ, [CAM_END - 4600, CAM_END - 2200], [0.35, 1]);
  const contentOpacity = useTransform(camZ, [CAM_END - 1600, CAM_END - 300], [0, 1]);
  const pointerEvents = useTransform(camZ, (v) =>
    v > CAM_END - 1400 ? "auto" : "none"
  );
  const W = 118; // vh
  const H = 66; // vh
  return (
    <div
      className="absolute left-1/2 top-1/2"
      style={{
        width: `${W}vh`,
        height: `${H}vh`,
        marginLeft: `${-W / 2}vh`,
        marginTop: `${SLAB_BOTTOM - H + 2}vh`,
        transform: `translate3d(0px, 0px, ${-END_SLAB}px)`,
      }}
    >
      <motion.div
        className="relative h-full w-full overflow-hidden rounded-[4px] bg-onyx ring-1 ring-gold/30"
        style={{
          opacity,
          pointerEvents,
          boxShadow:
            "0 60px 140px -40px rgba(0,0,0,0.95), 0 0 200px -40px rgba(227,207,169,0.35)",
        }}
      >
        <NeroVeins />
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 46% 52% at 50% 50%, rgba(14,13,12,0.78), rgba(14,13,12,0.2) 80%), linear-gradient(115deg, rgba(255,255,255,0.1), transparent 38%, transparent 70%, rgba(255,255,255,0.04))",
          }}
        />
        <motion.div
          style={{ opacity: contentOpacity }}
          className="relative flex h-full flex-col items-center justify-center px-[8vh] text-center"
        >
          <p className="eyebrow flex items-center gap-4 text-gold">
            End of the hall
          </p>
          <p className="mt-[3.4vh] max-w-[78vh] font-display text-[5.4vh] font-light leading-[1.08] text-cream">
            {LOT_DEFINITION}
          </p>
          <div className="mt-[5vh] origin-center scale-[1.2]">
            <StonButton href="#collection" variant="cream" size="lg">
              {GALLERY.cta}
            </StonButton>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/** Crisp vector "Nero Marquina Gold" veining for the end slab. */
function NeroVeins() {
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 1180 660"
      preserveAspectRatio="none"
    >
      <defs>
        <radialGradient id="nero-ground" cx="50%" cy="45%" r="75%">
          <stop offset="0%" stopColor="#24211d" />
          <stop offset="100%" stopColor="#0c0b0a" />
        </radialGradient>
        <filter id="nero-soft" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <rect width="1180" height="660" fill="url(#nero-ground)" />
      <g fill="none" stroke="#e3cfa9" strokeLinecap="round">
        <path
          d="M-20 540 C 180 450, 320 500, 520 340 S 840 150, 1200 96"
          strokeWidth="9"
          opacity="0.12"
          filter="url(#nero-soft)"
        />
        <path d="M-20 540 C 180 450, 320 500, 520 340 S 840 150, 1200 96" strokeWidth="1.8" opacity="0.6" />
        <path d="M520 340 C 600 392, 690 430, 742 676" strokeWidth="1.1" opacity="0.42" />
        <path d="M300 470 C 340 420, 330 380, 390 330" strokeWidth="0.8" opacity="0.35" />
        <path d="M96 -12 C 160 120, 300 190, 344 300 S 430 520, 384 676" strokeWidth="1" opacity="0.3" />
        <path d="M700 -12 C 770 120, 900 196, 1192 258" strokeWidth="0.9" opacity="0.34" />
        <path d="M860 180 C 900 260, 980 300, 1000 420 S 1080 600, 1192 640" strokeWidth="0.8" opacity="0.26" />
        <path d="M-12 220 C 90 240, 140 300, 230 300" strokeWidth="0.7" opacity="0.24" />
      </g>
      <g fill="none" stroke="#f3eee7" strokeLinecap="round" opacity="0.18">
        <path d="M40 640 C 220 560, 420 600, 600 520 S 900 430, 1192 470" strokeWidth="0.7" />
        <path d="M620 -12 C 600 90, 650 160, 610 250" strokeWidth="0.6" />
      </g>
    </svg>
  );
}

/* ── Arch frames you walk through ─────────────────────────── */

function Portal({ depth, camZ }: { depth: number; camZ: MotionValue<number> }) {
  const opacity = useTransform(
    camZ,
    [depth - 4600, depth - 2600, depth - 150, depth + 250],
    [0, 1, 1, 0]
  );
  return (
    <div
      aria-hidden="true"
      className="absolute left-1/2 top-1/2"
      style={{
        width: `${WALL_X * 2}vw`,
        height: `${HALL_H}vh`,
        marginLeft: `${-WALL_X}vw`,
        marginTop: `${-HALL_H / 2}vh`,
        transform: `translate3d(0px, ${(FLOOR_Y + CEIL_Y) / 2}vh, ${-depth}px)`,
      }}
    >
      <motion.div className="absolute inset-0" style={{ opacity }}>
        {/* ceiling beam */}
        <div
          className="absolute inset-x-0 top-0 h-[5vh] border-b border-gold/40"
          style={{
            background: "linear-gradient(to bottom, #0b0a09, #1c1a17)",
            boxShadow: "0 10px 40px -6px rgba(227,207,169,0.22)",
          }}
        />
        {/* pilasters */}
        {["left-0 border-r", "right-0 border-l"].map((c) => (
          <div
            key={c}
            className={`absolute bottom-0 top-0 w-[1.6vw] border-gold/30 ${c}`}
            style={{ background: "linear-gradient(to bottom, #12110f, #1f1c19 60%, #0e0d0c)" }}
          />
        ))}
        {/* inner hairline */}
        <div className="absolute inset-x-[1.6vw] bottom-0 top-[5vh] border-x border-cream/[0.06]" />
      </motion.div>
    </div>
  );
}

/* ═════════════════════════════════════════════════════════════
   TOUCH / SMALL SCREENS — 3D coverflow carousel
   ═════════════════════════════════════════════════════════════ */

function Coverflow({
  onSelectListing,
  flat,
}: GalleryCorridorProps & { flat: boolean }) {
  const scroller = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const centre = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let bestD = Infinity;
      cards.current.forEach((card, i) => {
        const item = card?.parentElement;
        if (!card || !item) return;
        const mid = item.offsetLeft + item.offsetWidth / 2;
        const off = (mid - centre) / item.offsetWidth;
        if (Math.abs(off) < bestD) {
          bestD = Math.abs(off);
          best = i;
        }
        if (flat) return;
        const a = Math.max(-1, Math.min(1, off));
        const abs = Math.abs(a);
        card.style.transform = `perspective(1000px) translateZ(${-abs * 90}px) rotateY(${-a * 35}deg) scale(${1 - abs * 0.15})`;
        card.style.opacity = String(1 - abs * 0.4);
      });
      if (best !== activeRef.current) {
        activeRef.current = best;
        setActive(best);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [flat]);

  const current = EXHIBITS[active];

  return (
    <section
      id="gallery"
      aria-label={GALLERY.title}
      className="relative overflow-hidden bg-ink py-24 sm:py-32 lg:py-36 text-cream"
    >
      {/* Receding hall floor behind the carousel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%]"
        style={{ perspective: "600px", perspectiveOrigin: "50% 0%" }}
      >
        <div
          className="absolute -inset-x-1/2 top-0 h-[180%] origin-top"
          style={{
            transform: "rotateX(72deg)",
            background: [
              "linear-gradient(to bottom, rgba(14,13,12,1), rgba(14,13,12,0) 30%)",
              "repeating-linear-gradient(to bottom, rgba(227,207,169,0.14) 0px, rgba(227,207,169,0.14) 2px, transparent 2px, transparent 90px)",
              "repeating-linear-gradient(to right, rgba(227,207,169,0.1) 0px, rgba(227,207,169,0.1) 2px, transparent 2px, transparent 12.5%)",
            ].join(","),
          }}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 55%, rgba(194,162,113,0.14), transparent 70%)",
        }}
      />

      <div className="site-container relative">
        <p className="eyebrow flex items-center gap-4 text-gold">
          {GALLERY.eyebrow}
        </p>
        <SplitReveal
          as="h2"
          text={GALLERY.title}
          accentWords={[1]}
          className="mt-6 font-display text-[clamp(2.55rem,7.9vw,4.3rem)] font-light leading-[0.95] tracking-[-0.02em]"
        />
        <p className="mt-6 max-w-md text-base font-light leading-relaxed text-cream/60">
          {GALLERY.body}
        </p>
      </div>

      <div
        ref={scroller}
        className="no-scrollbar relative mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-[13vw] pb-10 pt-6 sm:px-[30vw] [scrollbar-width:none]"
      >
        {EXHIBITS.map((ex, i) => {
          const listing = ex.listing;
          const body = (
            <>
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[4px] bg-graphite ring-1 ring-cream/15 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]">
                <Image
                  src={ex.image}
                  alt={ex.alt}
                  fill
                  sizes="(min-width: 640px) 40vw, 74vw"
                  className="object-cover"
                  style={{ objectPosition: ex.objectPosition ?? "50% 50%" }}
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(115deg, rgba(255,255,255,0.16), transparent 35%), linear-gradient(to top, rgba(14,13,12,0.85), transparent 45%)",
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 p-5 text-left">
                  <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">
                    {pad(i + 1)} · {ex.material}
                  </p>
                  <p className="mt-2 font-display text-[1.75rem] font-light leading-[1.05] text-cream">
                    {ex.name}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-3 text-[12px] text-cream/60">
                    <span className="truncate">{ex.price ?? ex.detail}</span>
                    {listing && (
                      <span className="inline-flex shrink-0 items-center gap-1 text-[11px] uppercase tracking-[0.2em] text-cream">
                        View lot
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {/* floor reflection */}
              <div
                aria-hidden="true"
                className="relative mt-2 h-16 w-full overflow-hidden rounded-[4px] opacity-40"
                style={{
                  maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.7), transparent)",
                  WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.7), transparent)",
                }}
              >
                <div className="absolute inset-x-0 top-0 aspect-[3/4] w-full" style={{ transform: "scaleY(-1)", transformOrigin: "50% 0%" }}>
                  <Image
                    src={ex.image}
                    alt=""
                    fill
                    sizes="74vw"
                    className="object-cover"
                    style={{ objectPosition: ex.objectPosition ?? "50% 50%" }}
                  />
                </div>
              </div>
            </>
          );
          return (
            <div key={ex.key} className="w-[74vw] max-w-[360px] shrink-0 snap-center">
              <div
                ref={(node) => {
                  cards.current[i] = node;
                }}
                className="will-change-transform"
              >
                {listing ? (
                  <button
                    type="button"
                    onClick={() => onSelectListing(listing)}
                    aria-label={`View lot: ${listing.name}, ${listing.origin}`}
                    className="block w-full cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                  >
                    {body}
                  </button>
                ) : (
                  <div>{body}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="site-container relative">
        <div className="flex items-center justify-between gap-6">
          <p className="eyebrow min-w-0 truncate text-cream/55" aria-live="polite">
            Hall {pad(active + 1)} — {current?.material}
          </p>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {EXHIBITS.map((ex, i) => (
              <span
                key={ex.key}
                className={`h-1 rounded-full transition-all duration-500 ${
                  i === active ? "w-6 bg-gold" : "w-1.5 bg-white/25"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start gap-6 border-t border-cream/10 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-sm font-display text-2xl font-light leading-snug text-cream/80">
            {LOT_DEFINITION}
          </p>
          <StonButton href="#collection" variant="cream">
            {GALLERY.cta}
          </StonButton>
        </div>
      </div>
    </section>
  );
}
