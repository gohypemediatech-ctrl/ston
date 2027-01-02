"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  LockOpen,
  MapPin,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  EASE_EXPO,
  Reveal,
  SPRING_SCROLL,
  SPRING_TILT,
  StonButton,
  TiltCard,
} from "@/components/fx";
import {
  FEATURED_COUNT,
  MARBLE_CATEGORIES,
  MARBLE_LISTINGS,
  lotHref,
  type MarbleApplication,
  type MarbleCategory,
  type MarbleListing,
} from "@/data/marbles";

export interface CollectionSectionProps {
  listings: MarbleListing[];
  activeApplication: MarbleApplication | "All";
  onChangeApplication: (app: MarbleApplication | "All") => void;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  unlockedIds: string[];
  onSelectListing: (listing: MarbleListing) => void;
}

/* ─────────────────────────────────────────────────────────────
   Local constants
   ───────────────────────────────────────────────────────────── */

type Space = MarbleApplication | "All";
type Columns = 1 | 2 | 3;

const SPACES: Space[] = ["All", "Kitchen", "Stairs", "Floor", "Wall"];

/** Per-column parallax travel [start, end] in px — middle column sits deeper. */
const COLUMN_DRIFT: Record<Columns, Array<[number, number]>> = {
  1: [[0, 0]],
  2: [
    [30, -30],
    [120, 10],
  ],
  3: [
    [40, -40],
    [150, 20],
    [70, -80],
  ],
};

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";

const pad2 = (n: number) => String(n).padStart(2, "0");

/* ─────────────────────────────────────────────────────────────
   Responsive column count (SSR-safe)
   ───────────────────────────────────────────────────────────── */

const MQ_LG = "(min-width: 1024px)";
const MQ_SM = "(min-width: 640px)";

function subscribeColumns(cb: () => void) {
  const lists = [window.matchMedia(MQ_LG), window.matchMedia(MQ_SM)];
  lists.forEach((m) => m.addEventListener("change", cb));
  return () => lists.forEach((m) => m.removeEventListener("change", cb));
}

function readColumns(): Columns {
  if (window.matchMedia(MQ_LG).matches) return 3;
  if (window.matchMedia(MQ_SM).matches) return 2;
  return 1;
}

function useGridColumns(): Columns {
  return useSyncExternalStore(subscribeColumns, readColumns, () => 3 as Columns);
}

/* ─────────────────────────────────────────────────────────────
   Thin line icons for "Explore by space"
   ───────────────────────────────────────────────────────────── */

function SpaceIcon({ space }: { space: Space }) {
  const common = {
    width: 34,
    height: 34,
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.15,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (space) {
    case "Kitchen":
      return (
        <svg {...common}>
          <path d="M3.5 15.5h25" />
          <path d="M4.5 15.5v1.6h23v-1.6" />
          <path d="M6 17.1V27h20v-9.9" />
          <path d="M16 17.1V27" />
          <path d="M13.2 21.6h1.2M17.6 21.6h1.2" />
          <path d="M21 15.5V8.2a2.6 2.6 0 0 1 5.2 0v1.2" />
          <path d="M9 15.5v-2.4h4.6v2.4" />
          <path d="M8 10.4c1.2-.8 2.4-.8 3.6 0" opacity={0.7} />
        </svg>
      );
    case "Stairs":
      return (
        <svg {...common}>
          <path d="M3.5 27.5h6v-5h6v-5h6v-5h7" />
          <path d="M3.5 27.5h25v-15" />
          <path d="M9.5 22.5l3-2.4M15.5 17.5l3-2.4M21.5 12.5l3-2.4" opacity={0.6} />
          <path d="M28.5 12.5V5" />
          <path d="M10.5 16l14-10" opacity={0.75} />
        </svg>
      );
    case "Floor":
      return (
        <svg {...common}>
          <path d="M9.2 11h13.6l6.2 16H3z" />
          <path d="M16 11v16" />
          <path d="M12.6 11L9.5 27M19.4 11l3.1 16" />
          <path d="M6.6 17.6h18.8M4.7 22.4h22.6" />
        </svg>
      );
    case "Wall":
      return (
        <svg {...common}>
          <rect x="4.5" y="4.5" width="23" height="23" rx="1" />
          <path d="M4.5 16h23" />
          <path d="M12.2 4.5V16M19.8 16v11.5" />
          <path d="M6.5 8.4c2.2 1.2 3.4 3 3.6 5.4" opacity={0.6} />
          <path d="M22 18.6c1.4 2 3.4 3.4 5.5 3.6" opacity={0.6} />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="4.5" y="4.5" width="10" height="10" rx="1" />
          <rect x="17.5" y="4.5" width="10" height="10" rx="1" />
          <rect x="4.5" y="17.5" width="10" height="10" rx="1" />
          <rect x="17.5" y="17.5" width="10" height="10" rx="1" />
          <path d="M7 7.6c1.8.8 3 2.2 3.4 4.4M20 20.6c1.8.8 3 2.2 3.4 4.4" opacity={0.6} />
        </svg>
      );
  }
}

/* ─────────────────────────────────────────────────────────────
   3D material rail — slabs leaning in a yard
   ───────────────────────────────────────────────────────────── */

function RailSlab({
  cat,
  index,
  active,
  shown,
  reduce,
  onPick,
}: {
  cat: MarbleCategory;
  index: number;
  active: boolean;
  shown: boolean;
  reduce: boolean;
  onPick: (cat: MarbleCategory) => void;
}) {
  const hidden = reduce
    ? { opacity: 0 }
    : { opacity: 0, rotateY: -48, x: 140 };
  const visible = reduce ? { opacity: 1 } : { opacity: 1, rotateY: 0, x: 0 };

  return (
    <motion.li
      className="relative w-[70vw] max-w-[300px] shrink-0 snap-start sm:w-[290px] sm:max-w-none lg:w-[316px]"
      initial={hidden}
      animate={shown ? visible : hidden}
      transition={{ duration: 1.4, delay: 0.08 * index, ease: EASE_EXPO }}
      style={{ transformPerspective: 1200, transformOrigin: "0% 50%" }}
    >
      <button
        type="button"
        onClick={() => onPick(cat)}
        aria-pressed={active}
        aria-label={`${cat.name} — ${cat.priceRange}, ${cat.availableQuantity}. Show ${cat.application.toLowerCase()} lots`}
        className={`group/slab relative block w-full cursor-pointer text-left ${FOCUS_RING} focus-visible:rounded-[8px]`}
        style={{ perspective: 1300 }}
      >
        {/* Floor shadow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 left-[6%] right-[2%] h-10 rounded-[50%] bg-ink/35 blur-2xl transition-[opacity,transform] duration-700 ease-expo group-hover/slab:scale-x-110 group-hover/slab:opacity-60"
        />

        {/* The slab face */}
        <span
          className="relative block aspect-[5/7] w-full transition-transform duration-[1000ms] ease-expo [transform-style:preserve-3d] [transform:rotateY(-14deg)] group-hover/slab:[transform:rotateY(0deg)_translateZ(56px)_translateY(-14px)] group-focus-visible/slab:[transform:rotateY(0deg)_translateZ(56px)_translateY(-14px)] motion-reduce:[transform:none]"
        >
          {/* Slab thickness (right edge) */}
          <span
            aria-hidden="true"
            className="absolute left-full top-0 h-full w-[15px] origin-left rounded-r-[3px] [transform:rotateY(90deg)]"
            style={{
              background:
                "linear-gradient(180deg,#e6ddd0 0%,#b8ab99 38%,#8a8178 70%,#5d554d 100%)",
            }}
          />
          {/* Top edge */}
          <span
            aria-hidden="true"
            className="absolute left-0 top-0 h-[15px] w-full origin-top [transform:rotateX(-90deg)]"
            style={{
              background: "linear-gradient(90deg,#d8cdbd,#efe7db 60%,#b8ab99)",
            }}
          />

          <span
            className={`absolute inset-0 block overflow-hidden rounded-[6px] bg-graphite transition-shadow duration-700 ${
              active
                ? "shadow-[0_0_0_2px_#c2a271,0_30px_50px_-28px_rgba(14,13,12,0.6)]"
                : "shadow-[0_30px_50px_-30px_rgba(14,13,12,0.55)]"
            }`}
          >
            <Image
              src={cat.image}
              alt=""
              fill
              draggable={false}
              sizes="(min-width: 1024px) 316px, (min-width: 640px) 290px, 70vw"
              className="object-cover transition-transform duration-[1600ms] ease-expo group-hover/slab:scale-[1.07]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-ink/10"
            />
            {/* Polished sheen sweep */}
            <span
              aria-hidden="true"
              className="absolute inset-0 -translate-x-full bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.22)_46%,transparent_62%)] transition-transform duration-[1400ms] ease-expo group-hover/slab:translate-x-full"
            />
          </span>

          {/* Floating top row */}
          <span
            className="absolute inset-x-4 top-4 flex items-center justify-between gap-2 [transform:translateZ(40px)]"
          >
            {cat.badge ? (
              <span className="rounded-full bg-paper/90 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ink backdrop-blur-md">
                {cat.badge}
              </span>
            ) : (
              <span />
            )}
          </span>

          {/* Floating info */}
          <span className="absolute inset-x-5 bottom-5 block text-cream [transform:translateZ(28px)]">
            <span className="eyebrow block text-gold-soft">{cat.tag}</span>
            <span className="mt-2.5 block font-display text-[1.9rem] font-light leading-[1] tracking-[-0.01em]">
              {cat.name}
            </span>
            <span className="mt-4 flex items-end justify-between gap-3 border-t border-cream/20 pt-3.5">
              <span className="block">
                <span className="block font-display text-xl leading-none">
                  {cat.priceRange}
                </span>
                <span className="mt-1.5 block text-[11px] tracking-[0.04em] text-cream/60">
                  {cat.availableQuantity}
                </span>
              </span>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cream/30 transition-[background-color,color,transform] duration-500 ease-expo group-hover/slab:rotate-45 group-hover/slab:bg-white group-hover/slab:text-ink">
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
              </span>
            </span>
          </span>
        </span>

        {/* Caption below the slab */}
        <span className="mt-7 flex items-center justify-between gap-3 px-1 text-[12px] text-ink/55">
          <span className="flex items-center gap-2">
            <span
              className={`h-1.5 w-1.5 rounded-full ${active ? "bg-gold" : "bg-ink/20"}`}
            />
            {cat.application}
          </span>
          <span>{cat.vendorCount} vendors</span>
        </span>
      </button>
    </motion.li>
  );
}

function MaterialRail({
  activeApplication,
  onPick,
  columns,
  reduce,
}: {
  activeApplication: Space;
  onPick: (cat: MarbleCategory) => void;
  columns: Columns;
  reduce: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, startLeft: 0, moved: false });
  const pausedRef = useRef(false);
  const shown = useInView(wrapRef, { once: true, amount: 0.25 });

  // Page-scroll drift of the whole rail.
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start end", "end start"],
  });
  const driftRange: [number, number] = reduce
    ? [0, 0]
    : columns === 1
      ? [50, -30]
      : [170, -90];
  const driftRaw = useTransform(scrollYProgress, [0, 1], driftRange);
  const drift = useSpring(driftRaw, SPRING_SCROLL);

  // Seamless infinite auto-scroll; pauses only during active drag or touch.
  useEffect(() => {
    let rafId = 0;
    let carry = 0;

    const tick = () => {
      const el = scrollerRef.current;
      if (el && !pausedRef.current && !drag.current.active) {
        const half = el.scrollWidth / 2;
        if (half > 0) {
          carry += 1.2;
          if (carry >= 1) {
            const px = Math.floor(carry);
            carry -= px;
            el.scrollLeft += px;
            if (el.scrollLeft >= half) {
              el.scrollLeft -= half;
            }
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const step = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector("li");
    const width = card ? card.getBoundingClientRect().width + 28 : 320;
    el.scrollBy({ left: dir * width, behavior: reduce ? "auto" : "smooth" });
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;
    drag.current = {
      active: true,
      startX: e.clientX,
      startLeft: el.scrollLeft,
      moved: false,
    };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = scrollerRef.current;
    if (!d.active || !el) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 6) d.moved = true;
    if (d.moved) el.scrollLeft = d.startLeft - dx;
  };
  const endDrag = () => {
    drag.current.active = false;
  };
  const onClickCapture = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <div className="site-container flex items-end justify-between gap-6">
        <h2 className="font-sans text-3xl font-bold leading-none tracking-tight text-ink sm:text-4xl lg:text-[42px]">
          New Arrivals
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous materials"
            className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-ink/20 text-ink transition-colors duration-500 hover:border-ink hover:bg-ink hover:text-cream ${FOCUS_RING}`}
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next materials"
            className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-ink/20 text-ink transition-colors duration-500 hover:border-ink hover:bg-ink hover:text-cream ${FOCUS_RING}`}
          >
            <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
        }}
        onTouchStart={() => {
          pausedRef.current = true;
        }}
        onTouchEnd={() => {
          pausedRef.current = false;
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        className="no-scrollbar relative mt-2 overflow-x-auto overflow-y-hidden overscroll-x-contain select-none rail-pad scroll-pl-(--rail-pad) md:cursor-grab md:active:cursor-grabbing"
      >
        <motion.ul
          className="flex w-max gap-5 pb-16 pl-(--rail-pad) pr-[max(var(--rail-pad),12vw)] pt-8 sm:gap-7 sm:pt-10"
          style={{ x: drift }}
        >
          {[0, 1].map((dup) =>
            MARBLE_CATEGORIES.map((cat, i) => (
              <RailSlab
                key={`${cat.id}-${dup}`}
                cat={cat}
                index={i}
                active={activeApplication === cat.application}
                shown={shown}
                reduce={reduce}
                onPick={onPick}
              />
            ))
          )}
        </motion.ul>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Grid card — tilt, depth chips, image counter-shift
   ───────────────────────────────────────────────────────────── */

function Chip({
  children,
  tone = "light",
}: {
  children: ReactNode;
  tone?: "light" | "dark" | "gold";
}) {
  const tones = {
    light: "bg-paper/85 text-ink ring-ink/5",
    dark: "bg-ink/55 text-cream ring-cream/15",
    gold: "bg-gold text-ink ring-gold-soft/40",
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] shadow-[0_10px_24px_-12px_rgba(14,13,12,0.5)] ring-1 backdrop-blur-md ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

function LotCard({
  item,
  index,
  columns,
  progress,
  unlocked,
  reduce,
  onSelect,
}: {
  item: MarbleListing;
  index: number;
  columns: Columns;
  progress: MotionValue<number>;
  unlocked: boolean;
  reduce: boolean;
  onSelect: (listing: MarbleListing) => void;
}) {
  const col = index % columns;
  const range = COLUMN_DRIFT[columns][col] ?? [0, 0];
  const yRaw = useTransform(progress, [0, 1], reduce ? [0, 0] : range);
  const y = useSpring(yRaw, SPRING_SCROLL);

  // Image drifts opposite to the cursor for depth behind the frame.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, SPRING_TILT);
  const smy = useSpring(my, SPRING_TILT);
  const imgX = useTransform(smx, (v) => v * -22);
  const imgY = useTransform(smy, (v) => v * -22);

  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const rate = item.pricePerSqFt.toLocaleString("en-IN");
  const stock = item.availableSqFt.toLocaleString("en-IN");

  return (
    <motion.div style={{ y }}>
      <Reveal tilt y={90} delay={col * 0.12} duration={1.3}>
        <TiltCard
          max={7}
          hoverScale={1.015}
          onClick={() => onSelect(item)}
          className="group/lot cursor-pointer rounded-2xl"
        >
          <article
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            className="relative overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_24px_48px_-32px_rgba(14,13,12,0.35)] transition-shadow duration-700 group-hover/lot:shadow-[0_40px_70px_-36px_rgba(14,13,12,0.45)]"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Image window */}
            <div className="relative aspect-[4/3] overflow-hidden bg-bone">
              <motion.div
                className="absolute -inset-[6%]"
                style={reduce ? undefined : { x: imgX, y: imgY }}
              >
                <Image
                  src={item.image}
                  alt={`${item.name} — ${item.finish.toLowerCase()} natural stone from ${item.origin}`}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                  className="object-cover transition-transform duration-[1400ms] ease-expo group-hover/lot:scale-[1.06]"
                />
              </motion.div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-ink/30 via-transparent to-ink/20"
              />
            </div>

            {/* Depth layer over the image */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/3]"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div
                className="absolute right-3.5 top-3.5 flex items-start justify-end"
                style={{ transform: "translateZ(50px)" }}
              >
                {unlocked ? (
                  <Chip tone="gold">
                    <LockOpen className="h-3.5 w-3.5" strokeWidth={1.6} />
                    Vendor unlocked
                  </Chip>
                ) : (
                  <Chip tone="dark">
                    <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.6} />
                    Inspected
                  </Chip>
                )}
              </div>
            </div>

            {/* Compact Info */}
            <div
              className="relative px-4 pb-4 pt-4 sm:px-5"
              style={{ transform: "translateZ(22px)" }}
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="truncate font-sans text-lg font-semibold tracking-tight text-ink sm:text-xl">
                  {item.name}
                </h3>
                <span className="flex shrink-0 items-center gap-1 text-xs text-ink/55">
                  <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={1.5} />
                  {item.vendor.city}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-ink/10 pt-3">
                <div className="min-w-0">
                  <p className="font-sans text-base font-semibold leading-none text-ink">
                    From ₹{rate}
                    <span className="ml-1 text-xs font-normal text-ink/55">/ sq.ft</span>
                  </p>
                  <p className="mt-1.5 font-sans text-[11px] tracking-[0.02em] text-ink/55">
                    {stock} sq.ft available
                  </p>
                </div>
                <Link
                  href={lotHref(item.id)}
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`View this lot — ${item.name}`}
                  className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full pl-3 pr-1 text-[11px] font-medium uppercase tracking-[0.16em] text-ink transition-colors duration-500 hover:bg-ink hover:text-cream ${FOCUS_RING}`}
                >
                  View lot
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-cream transition-transform duration-500 ease-expo group-hover/lot:rotate-45">
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
                  </span>
                </Link>
              </div>
            </div>
          </article>
        </TiltCard>
      </Reveal>
    </motion.div>
  );
}

/** Live "06 lots" counter with a rolling digit. */
function LotCount({ count, className }: { count: number; className?: string }) {
  return (
    <p
      aria-live="polite"
      className={`shrink-0 items-baseline gap-2 whitespace-nowrap ${className ?? ""}`}
    >
      <span className="relative inline-flex h-[1.05em] overflow-hidden font-display text-[2.2rem] font-light leading-none tabular-nums text-ink sm:text-[2.6rem]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={count}
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.6, ease: EASE_EXPO }}
            className="inline-block"
          >
            {pad2(count)}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="eyebrow text-ink/50">{count === 1 ? "lot" : "lots"}</span>
    </p>
  );
}

/* ─────────────────────────────────────────────────────────────
   Section
   ───────────────────────────────────────────────────────────── */

export function CollectionSection({
  listings,
  activeApplication,
  onChangeApplication,
  searchQuery,
  onChangeSearch,
  unlockedIds,
  onSelectListing,
}: CollectionSectionProps) {
  const reduce = useReducedMotionSafe();
  const columns = useGridColumns();
  const [showAll, setShowAll] = useState(false);

  const gridRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: gridProgress } = useScroll({
    target: gridRef,
    offset: ["start end", "end start"],
  });

  const visible = listings;

  /* Counts per space (honouring the search filter) */
  const spaceCounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const pool = MARBLE_LISTINGS.filter(
      (item) =>
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.origin.toLowerCase().includes(q) ||
        item.vendor.city.toLowerCase().includes(q)
    );
    const counts: Record<Space, number> = {
      All: pool.length,
      Kitchen: 0,
      Stairs: 0,
      Floor: 0,
      Wall: 0,
    };
    pool.forEach((item) =>
      item.applications.forEach((a) => {
        counts[a] += 1;
      })
    );
    return counts;
  }, [searchQuery]);

  const filtersActive =
    activeApplication !== "All" || searchQuery.trim().length > 0;

  const clearAll = () => {
    onChangeApplication("All");
    onChangeSearch("");
  };

  const scrollToGrid = () => {
    const el = document.getElementById("collection-grid");
    if (!el) return;
    const lenis = window.__lenis;
    if (lenis) {
      lenis.scrollTo(el, { offset: -260, duration: 1.6 });
    } else {
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  };

  const pickCategory = (cat: MarbleCategory) => {
    onChangeApplication(cat.application);
    scrollToGrid();
  };

  const count = visible.length;
  const shownLots = showAll ? visible : visible.slice(0, FEATURED_COUNT);
  const hiddenCount = count - shownLots.length;

  return (
    <section
      id="collection"
      className="relative isolate overflow-x-clip bg-paper pt-10 pb-20 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28 text-ink"
    >
      {/* Ambient light pools */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-[12%] top-[2%] h-[38rem] w-[38rem] rounded-full bg-gold-soft/30 blur-[130px]" />
        <div className="absolute -left-[18%] top-[42%] h-[34rem] w-[34rem] rounded-full bg-rose/15 blur-[150px]" />
        <div className="absolute -right-[10%] bottom-[6%] h-[30rem] w-[30rem] rounded-full bg-bone/70 blur-[120px]" />
      </div>

      {/* ── 3D material rail (New Arrivals) ────────────────── */}
      <MaterialRail
        activeApplication={activeApplication}
        onPick={pickCategory}
        columns={columns}
        reduce={reduce}
      />

      {/* ── Filters + grid ─────────────────────────────────── */}
      <div className="site-container relative">
        <Reveal y={30}>
          <div className="mt-6 border-y border-ink/10 py-7 sm:mt-10">
            <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <div className="flex items-end justify-between gap-4">
                  <p className="eyebrow text-ink/50">Explore by space</p>
                  <LotCount count={count} className="flex lg:hidden" />
                </div>
                <div
                  role="group"
                  aria-label="Filter lots by space"
                  className="no-scrollbar -mx-5 mt-2 flex gap-1.5 overflow-x-auto px-5 pb-6 pt-2 -mb-6 sm:mx-0 sm:px-0"
                >
                  {SPACES.map((space) => {
                    const active = activeApplication === space;
                    return (
                      <button
                        key={space}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChangeApplication(space)}
                        className={`group/space relative flex min-w-[86px] shrink-0 cursor-pointer flex-col items-center gap-2.5 rounded-2xl px-4 pb-3.5 pt-4 transition-colors duration-500 ${
                          active ? "text-cream" : "text-ink/70 hover:text-ink"
                        } ${FOCUS_RING}`}
                        style={{ perspective: 500 }}
                      >
                        {active && (
                          <motion.span
                            layoutId="collection-space-active"
                            className="absolute inset-0 rounded-2xl bg-ink shadow-[0_18px_34px_-18px_rgba(14,13,12,0.7)]"
                            transition={{ type: "spring", stiffness: 380, damping: 34 }}
                          />
                        )}
                        <span
                          className={`relative block transition-[transform,filter] duration-500 ease-expo [transform-style:preserve-3d] group-hover/space:[transform:translateY(-4px)_rotateX(22deg)_translateZ(14px)] group-hover/space:drop-shadow-[0_8px_6px_rgba(14,13,12,0.25)] motion-reduce:transform-none ${
                            active ? "text-gold-soft" : ""
                          }`}
                        >
                          <SpaceIcon space={space} />
                        </span>
                        <span className="relative flex items-baseline gap-1.5 text-[13px] tracking-[0.03em]">
                          {space}
                          <span
                            className={`text-[11px] tabular-nums ${
                              active ? "text-gold-soft/80" : "text-ink/40"
                            }`}
                          >
                            {pad2(spaceCounts[space])}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="relative w-full lg:w-80">
                  <label htmlFor="collection-search" className="sr-only">
                    Search the collection
                  </label>
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/45"
                    strokeWidth={1.6}
                  />
                  <input
                    id="collection-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => onChangeSearch(e.target.value)}
                    placeholder="Search stone, origin or city…"
                    autoComplete="off"
                    className="h-12 w-full rounded-full border border-ink/15 bg-paper/70 pl-11 pr-11 text-[16px] sm:text-[14px] text-ink outline-none transition-colors duration-300 placeholder:text-ink/40 hover:border-ink/30 focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold [&::-webkit-search-cancel-button]:appearance-none"
                  />
                  <AnimatePresence>
                    {searchQuery && (
                      <motion.button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => onChangeSearch("")}
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={{ duration: 0.3, ease: EASE_EXPO }}
                        className={`absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink/60 hover:bg-ink hover:text-cream ${FOCUS_RING}`}
                      >
                        <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>

                <LotCount count={count} className="hidden lg:flex" />

                <AnimatePresence>
                  {filtersActive && (
                    <motion.button
                      type="button"
                      onClick={clearAll}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.4, ease: EASE_EXPO }}
                      className={`hidden shrink-0 cursor-pointer items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-plum underline decoration-plum/30 underline-offset-[6px] transition-colors hover:decoration-plum lg:inline-flex ${FOCUS_RING}`}
                    >
                      <X aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
                      Clear
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Grid */}
        <div
          ref={gridRef}
          id="collection-grid"
          className="relative mt-14 scroll-mt-64 sm:mt-16"
        >
          <div className="relative grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 sm:gap-y-16 lg:grid-cols-3 lg:gap-x-8">
            <AnimatePresence mode="popLayout" initial={false}>
              {shownLots.map((item, i) => (
                <motion.div
                  key={item.id}
                  layout={!reduce}
                  initial={{ opacity: 0, scale: 0.92, y: 40 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.35, ease: EASE_EXPO } }}
                  transition={{ duration: 0.8, ease: EASE_EXPO }}
                >
                  <LotCard
                    item={item}
                    index={i}
                    columns={columns}
                    progress={gridProgress}
                    unlocked={unlockedIds.includes(item.id)}
                    reduce={reduce}
                    onSelect={onSelectListing}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {hiddenCount > 0 && (
            <div className="mt-16 flex flex-col items-center gap-4 sm:mt-20">
              <p className="eyebrow text-ink/45">
                Showing {pad2(shownLots.length)} of {pad2(count)} lots
              </p>
              <StonButton variant="ink" size="lg" onClick={() => setShowAll(true)}>
                Show all {count} lots
              </StonButton>
            </div>
          )}

          <AnimatePresence>
            {count === 0 && (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.8, ease: EASE_EXPO }}
                className="relative flex flex-col items-center overflow-hidden rounded-2xl border border-dashed border-ink/15 bg-white/60 px-6 py-20 text-center sm:py-28"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none font-display text-[clamp(12rem,34vw,30rem)] font-light leading-none text-outline-ink opacity-25"
                >
                  00
                </span>
                <p className="eyebrow relative text-ink/50">No matching lots</p>
                <p className="relative mt-5 max-w-xl font-display text-[clamp(1.9rem,3.6vw,2.7rem)] font-light leading-[1.05] text-ink">
                  Nothing in the gallery matches{" "}
                  <span className="text-plum">this combination</span> yet.
                </p>
                <p className="relative mt-4 max-w-md text-[15px] font-light leading-relaxed text-ink/60">
                  Try another space, finish or city — or reset to see every lot.
                </p>
                <div className="relative mt-9">
                  <StonButton variant="ghost-ink" onClick={clearAll}>
                    Reset filters
                  </StonButton>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
