"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, MapPin } from "lucide-react";
import {
  EASE_EXPO,
  Parallax,
  Reveal,
  SPRING_SCROLL,
  SplitReveal,
  TiltCard,
} from "@/components/fx";
import {
  MARBLE_LISTINGS,
  lotHref,
  type MarbleApplication,
  type MarbleListing,
} from "@/data/marbles";
import { SHOP } from "@/data/site";
import { useSiteLinks } from "@/components/chrome/useSiteLinks";
import { resetSmoothScroll } from "@/components/SmoothScroll";

/* ─────────────────────────────────────────────────────────────
   Shared
   ───────────────────────────────────────────────────────────── */

type Tone = "light" | "dark";

export interface ShopRailProps {
  unlockedIds: string[];
}

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";

const pad2 = (n: number) => String(n).padStart(2, "0");
const inr = (n: number) => n.toLocaleString("en-IN");

/** One merchandising badge per lot, most useful first (skipping the rail's own theme). */
function badgeFor(item: MarbleListing, skip?: string): string | null {
  const badges = [
    item.isNew && "New arrival",
    item.availableSqFt < 10000 && "Limited lot",
    item.pricePerSqFt < 250 && "Best value",
  ].filter((b): b is string => Boolean(b) && b !== skip);
  return badges[0] ?? null;
}

const byId = (ids: string[]) =>
  ids
    .map((id) => MARBLE_LISTINGS.find((l) => l.id === id))
    .filter((l): l is MarbleListing => Boolean(l));

/* ─────────────────────────────────────────────────────────────
   Product card — tilt, depth badges, floating price, room swap
   ───────────────────────────────────────────────────────────── */

function ProductCard({
  item,
  index,
  tone,
  unlocked,
  reduce,
  skipBadge,
}: {
  item: MarbleListing;
  index: number;
  tone: Tone;
  unlocked: boolean;
  reduce: boolean;
  skipBadge?: string;
}) {
  const router = useRouter();
  const href = lotHref(item.id);
  const dark = tone === "dark";
  const badge = badgeFor(item, skipBadge);
  const roomImage = item.room ?? (item.image !== item.swatch ? item.image : undefined);
  const city = item.vendor.city.split(",")[0];

  return (
    <li className="w-[74vw] max-w-[20rem] shrink-0 snap-start sm:w-[17.5rem]">
      <motion.div
        className="h-full"
        initial={
          reduce
            ? { opacity: 0 }
            : { opacity: 0, z: -280, rotateY: -18, y: 46 }
        }
        whileInView={{ opacity: 1, z: 0, rotateY: 0, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration: 1.15,
          delay: Math.min(index, 5) * 0.07,
          ease: EASE_EXPO,
        }}
        style={{ transformPerspective: 1200 }}
      >
        <TiltCard
          max={8}
          hoverScale={1.02}
          onClick={() => {
            resetSmoothScroll();
            router.push(href);
          }}
          className="group/card cursor-pointer rounded-[20px]"
        >
          <article
            className={`relative flex h-full flex-col rounded-[20px] p-2.5 ring-1 transition-shadow duration-700 ${
              dark
                ? "bg-onyx ring-cream/10 shadow-[0_40px_70px_-40px_rgba(0,0,0,0.95)] group-hover/card:ring-gold/35"
                : "bg-white ring-ink/[0.08] shadow-[0_30px_60px_-38px_rgba(14,13,12,0.42)] group-hover/card:shadow-[0_50px_80px_-40px_rgba(14,13,12,0.55)]"
            }`}
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Image window: stone face, swaps to the stone in a space on hover */}
            <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-bone">
              <Image
                src={item.swatch}
                alt={`${item.name} — ${item.finish.toLowerCase()} natural stone from ${item.origin}`}
                fill
                sizes="(min-width: 640px) 280px, 74vw"
                className="object-cover transition-transform duration-[1400ms] ease-expo group-hover/card:scale-[1.08]"
              />
              {roomImage && (
                <Image
                  src={roomImage}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="(min-width: 640px) 280px, 74vw"
                  className="scale-[1.08] object-cover opacity-0 transition-[opacity,transform] duration-700 ease-expo group-hover/card:scale-100 group-hover/card:opacity-100"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-ink/25 via-transparent to-ink/50"
              />
              <p className="absolute bottom-3.5 left-3.5 text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream/90">
                <span className={roomImage ? "group-hover/card:hidden" : undefined}>
                  {item.finish} · {item.thickness}
                </span>
                {roomImage && (
                  <span className="hidden group-hover/card:inline">In a space</span>
                )}
              </p>
            </div>

            {/* Depth layer: badges */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-2.5 top-2.5 aspect-[4/5]"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div
                className="absolute inset-x-3 top-3 flex items-start justify-between gap-2"
                style={{ transform: "translateZ(44px)" }}
              >
                {badge ? (
                  <span className="inline-flex items-center rounded-full bg-paper/90 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-ink shadow-[0_10px_24px_-12px_rgba(14,13,12,0.6)] ring-1 ring-ink/5 backdrop-blur-md">
                    {badge}
                  </span>
                ) : (
                  <span />
                )}
                {unlocked && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-ink shadow-[0_10px_24px_-12px_rgba(14,13,12,0.6)]">
                    <Check className="h-3 w-3" strokeWidth={2} />
                    Reserved
                  </span>
                )}
              </div>
            </div>

            {/* Info */}
            <div
              className="relative flex flex-1 flex-col px-2 pb-1.5 pt-5"
              style={{ transform: "translateZ(22px)" }}
            >
              <p
                className={`flex items-center gap-2.5 ${dark ? "text-cream/60" : "text-ink/60"}`}
              >
                <span className="truncate text-[10.5px] font-medium uppercase tracking-[0.24em]">
                  {item.origin}
                </span>
              </p>
              <h3
                className={`mt-2.5 line-clamp-2 min-h-[2.08em] font-display text-[1.45rem] font-light leading-[1.04] tracking-[-0.01em] ${
                  dark ? "text-cream" : "text-ink"
                }`}
              >
                {item.name}
              </h3>

              {/* Price + stock */}
              <dl
                className={`mt-4 grid grid-cols-[1fr_auto] items-start gap-4 border-t pt-4 font-sans lining-nums tabular-nums ${
                  dark ? "border-cream/10" : "border-ink/10"
                }`}
              >
                <div>
                  <dt className={`text-[10px] font-medium uppercase tracking-[0.2em] ${dark ? "text-cream/60" : "text-ink/60"}`}>
                    Price
                  </dt>
                  <dd className={`mt-1.5 whitespace-nowrap text-[1.3rem] font-medium leading-none tracking-[-0.01em] ${dark ? "text-cream" : "text-ink"}`}>
                    ₹{inr(item.pricePerSqFt)}
                    <span className={`ml-1 text-[12px] font-normal tracking-normal ${dark ? "text-cream/50" : "text-ink/50"}`}>
                      / sq.ft
                    </span>
                  </dd>
                </div>
                <div className="text-right">
                  <dt className={`text-[10px] font-medium uppercase tracking-[0.2em] ${dark ? "text-cream/60" : "text-ink/60"}`}>
                    In stock
                  </dt>
                  <dd className={`mt-1.5 whitespace-nowrap text-[13px] leading-none ${dark ? "text-cream/75" : "text-ink/70"}`}>
                    {inr(item.availableSqFt)} sq.ft
                  </dd>
                </div>
              </dl>
              <p
                className={`mt-3.5 flex items-center gap-1.5 text-[12.5px] ${
                  dark ? "text-cream/55" : "text-ink/55"
                }`}
              >
                <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={1.5} />
                <span className="truncate">Yard in {city}</span>
              </p>

              <div className="mt-auto pt-5">
                <Link
                  href={href}
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`View this lot — ${item.name}`}
                  className={`flex h-11 w-full cursor-pointer items-center justify-between rounded-full pl-4 pr-1.5 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors duration-500 ${FOCUS_RING} ${
                    dark
                      ? "border border-cream/15 text-cream hover:border-cream hover:bg-white hover:text-ink"
                      : "border border-ink/15 text-ink hover:border-ink hover:bg-ink hover:text-cream"
                  }`}
                >
                  {SHOP.viewLot}
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full transition-transform duration-500 ease-expo group-hover/card:rotate-45 ${
                      dark ? "bg-white text-ink" : "bg-ink text-cream"
                    }`}
                  >
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
                  </span>
                </Link>
              </div>
            </div>
          </article>
        </TiltCard>
      </motion.div>
    </li>
  );
}

/** Last tile of every rail — jump to the full, filterable collection. */
function BrowseAllTile({ tone, total }: { tone: Tone; total: number }) {
  const dark = tone === "dark";
  const { resolve, navigate } = useSiteLinks();
  return (
    <li className="w-[60vw] max-w-[16rem] shrink-0 snap-start sm:w-[14rem]">
      <a
        href={resolve("#collection")}
        onClick={navigate}
        className={`group/all relative flex h-full min-h-[22rem] flex-col justify-between overflow-hidden rounded-[20px] border border-dashed p-6 transition-colors duration-500 ${FOCUS_RING} ${
          dark
            ? "border-cream/20 text-cream hover:border-gold/60"
            : "border-ink/20 text-ink hover:border-ink/60"
        }`}
      >
        <span className={`eyebrow ${dark ? "text-cream/50" : "text-ink/50"}`}>
          {pad2(total)} lots
        </span>
        <span className="font-display text-[1.75rem] font-light leading-[1.02]">
          {SHOP.browseAll}
        </span>
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-700 ease-expo group-hover/all:translate-x-2 ${
            dark ? "bg-white text-ink" : "bg-ink text-cream"
          }`}
        >
          <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
        </span>
      </a>
    </li>
  );
}

/* ─────────────────────────────────────────────────────────────
   Rail — horizontal shelf with drag, arrows and progress
   ───────────────────────────────────────────────────────────── */

export function ProductRail({
  label,
  note,
  items,
  tone,
  unlockedIds,
  skipBadge,
}: {
  label: string;
  note: string;
  items: MarbleListing[];
  tone: Tone;
  skipBadge?: string;
} & ShopRailProps) {
  const reduce = useReducedMotionSafe();
  const dark = tone === "dark";
  const scrollerRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, startLeft: 0, moved: false });
  const [edges, setEdges] = useState({ start: true, end: false });

  const { scrollXProgress } = useScroll({ container: scrollerRef });
  const bar = useSpring(scrollXProgress, SPRING_SCROLL);

  const measure = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const start = el.scrollLeft <= 4;
    const end = el.scrollLeft >= max - 4;
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const step = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector("li");
    const width = card ? card.getBoundingClientRect().width + 24 : 300;
    const perPage = Math.max(1, Math.floor(el.clientWidth / width) - 1);
    el.scrollBy({ left: dir * width * perPage, behavior: reduce ? "auto" : "smooth" });
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;
    drag.current = { active: true, startX: e.clientX, startLeft: el.scrollLeft, moved: false };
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

  const arrow = `flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border transition-[color,background-color,border-color,opacity] duration-500 disabled:cursor-default disabled:opacity-30 ${FOCUS_RING} ${
    dark
      ? "border-cream/20 text-cream enabled:hover:border-cream enabled:hover:bg-white enabled:hover:text-ink"
      : "border-ink/20 text-ink enabled:hover:border-ink enabled:hover:bg-ink enabled:hover:text-cream"
  }`;

  return (
    <div className="relative">
      <div className="site-container flex items-end justify-between gap-6">
        <div className="min-w-0">
          <p className={`eyebrow truncate ${dark ? "text-cream/50" : "text-ink/50"}`}>
            {note}
          </p>
          <h3
            className={`mt-3 flex items-baseline gap-3 font-display text-[1.7rem] font-light leading-none tracking-[-0.01em] sm:text-[2rem] ${
              dark ? "text-cream" : "text-ink"
            }`}
          >
            {label}
            <span
              className={`font-sans text-[12px] tabular-nums tracking-[0.12em] ${
                dark ? "text-gold" : "text-plum"
              }`}
            >
              {pad2(items.length)}
            </span>
          </h3>
        </div>
        <div className="flex shrink-0 items-center gap-5">
          <div
            aria-hidden="true"
            className={`relative hidden h-px w-36 overflow-hidden md:block ${
              dark ? "bg-white/15" : "bg-ink/15"
            }`}
          >
            <motion.span
              className={`absolute inset-0 origin-left ${dark ? "bg-gold" : "bg-ink"}`}
              style={{ scaleX: bar }}
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={edges.start}
              aria-label={`Previous — ${label}`}
              className={arrow}
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={edges.end}
              aria-label={`Next — ${label}`}
              className={arrow}
            >
              <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        role="region"
        aria-label={`${label} — ${items.length} lots`}
        onScroll={measure}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        className="no-scrollbar relative snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain select-none rail-pad scroll-pl-(--rail-pad) md:cursor-grab md:snap-none md:active:cursor-grabbing"
      >
        <ul className="flex w-max items-stretch gap-4 pb-16 pl-(--rail-pad) pr-(--rail-pad) pt-9 sm:gap-6">
          {items.map((item, i) => (
            <ProductCard
              key={item.id}
              item={item}
              index={i}
              tone={tone}
              unlocked={unlockedIds.includes(item.id)}
              reduce={reduce}
              skipBadge={skipBadge}
            />
          ))}
          <BrowseAllTile tone={tone} total={MARBLE_LISTINGS.length} />
        </ul>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Section shell — header, parallax word, floating 3D swatches
   ───────────────────────────────────────────────────────────── */

const FLOATERS = [
  { id: "calacatta-gold", cls: "right-[6%] top-[3.5rem] w-28 lg:w-36", speed: -0.35, rotate: 10, rx: 18, ry: -24 },
  { id: "emerald-green-onyx", cls: "right-[19%] top-[9rem] w-20 lg:w-24", speed: 0.25, rotate: -12, rx: -14, ry: 20 },
  { id: "nero-marquina-gold", cls: "right-[2%] top-[15rem] w-16 lg:w-20", speed: -0.15, rotate: 16, rx: 22, ry: 14 },
];

function ShopShell({
  id,
  tone,
  eyebrow,
  title,
  accentWords,
  body,
  giant,
  floaters,
  children,
}: {
  id: string;
  tone: Tone;
  eyebrow: string;
  title: string;
  accentWords: readonly number[];
  body: string;
  giant: string;
  floaters: string[];
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotionSafe();
  const dark = tone === "dark";
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, SPRING_SCROLL);
  const giantX = useTransform(p, [0, 1], ["8%", "-34%"]);

  const tiles = floaters
    .map((fid, i) => ({ ...FLOATERS[i % FLOATERS.length], listing: MARBLE_LISTINGS.find((l) => l.id === fid) }))
    .filter((t) => t.listing);

  return (
    <section
      id={id}
      ref={ref}
      className={`relative overflow-x-clip py-24 sm:py-32 lg:py-36 ${
        dark ? "bg-ink text-cream" : "bg-white text-ink"
      }`}
    >
      {/* Ambient light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {dark ? (
          <>
            <div className="absolute -left-60 top-[10%] h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(circle,rgba(91,31,58,0.42),transparent_62%)]" />
            <div className="absolute -right-48 bottom-[6%] h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle,rgba(194,162,113,0.14),transparent_62%)]" />
          </>
        ) : null}
      </div>

      {/* Giant outlined word drifting with scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-8 select-none sm:top-10"
      >
        <motion.p
          style={reduce ? undefined : { x: giantX }}
          className={`whitespace-nowrap font-display text-[clamp(5rem,13vw,14rem)] font-light leading-none tracking-[-0.02em] ${
            dark ? "text-outline-cream opacity-40" : "text-outline-ink opacity-50"
          }`}
        >
          {giant} — {giant}
        </motion.p>
      </div>

      {/* Floating 3D swatches (desktop) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
        {tiles.map((t) => (
          <Parallax
            key={t.id}
            speed={t.speed}
            rotate={t.rotate}
            rotateX={t.rx}
            rotateY={t.ry}
            className={`absolute ${t.cls}`}
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[10px] shadow-[0_30px_50px_-20px_rgba(14,13,12,0.55)] ring-1 ring-black/5">
              <Image src={t.listing!.swatch} alt="" fill sizes="144px" className="object-cover" />
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.35),transparent_45%)]" />
            </div>
          </Parallax>
        ))}
      </div>

      <div className="relative z-10">
        <div className="site-container">
          <div className="grid grid-cols-12 items-end gap-x-6 gap-y-6 pt-10 sm:pt-16 lg:gap-x-12">
            <div className="col-span-12 md:col-span-8 lg:col-span-7">
              <Reveal className={`flex items-center gap-4 ${dark ? "text-gold" : "text-plum"}`}>
                <span className="eyebrow">{eyebrow}</span>
              </Reveal>
              <SplitReveal
                as="h2"
                text={title}
                accentWords={[...accentWords]}
                className={`mt-6 text-balance font-display text-[clamp(2.2rem,3.9vw,3.8rem)] font-light leading-[0.98] tracking-[-0.02em] ${
                  dark ? "text-cream" : "text-ink"
                }`}
              />
              <Reveal delay={0.15}>
                <p
                  className={`mt-6 max-w-xl text-[15px] font-light leading-relaxed sm:text-base ${
                    dark ? "text-cream/60" : "text-ink/60"
                  }`}
                >
                  {body}
                </p>
              </Reveal>
            </div>
          </div>
        </div>

        <div className="mt-12 space-y-10 sm:mt-16 sm:space-y-14">{children}</div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   1 — New arrivals + Best value (light)
   ───────────────────────────────────────────────────────────── */

export function ShopArrivals(props: ShopRailProps) {
  const copy = SHOP.arrivals;
  const arrivals = useMemo(() => MARBLE_LISTINGS.filter((l) => l.isNew), []);
  const value = useMemo(
    () =>
      MARBLE_LISTINGS.filter((l) => l.pricePerSqFt < 400).sort(
        (a, b) => a.pricePerSqFt - b.pricePerSqFt
      ),
    []
  );

  return (
    <ShopShell
      id="shop"
      tone="light"
      eyebrow={copy.eyebrow}
      title={copy.title}
      accentWords={copy.accentWords}
      body={copy.body}
      giant={copy.giant}
      floaters={["calacatta-gold", "emerald-green-onyx", "nero-marquina-gold"]}
    >
      <ProductRail
        {...props}
        tone="light"
        label={copy.rails.arrivals.label}
        note={copy.rails.arrivals.note}
        items={arrivals}
        skipBadge="New arrival"
      />
      <ProductRail
        {...props}
        tone="light"
        label={copy.rails.value.label}
        note={copy.rails.value.note}
        items={value}
        skipBadge="Best value"
      />
    </ShopShell>
  );
}

/* ─────────────────────────────────────────────────────────────
   2 — Shop by space, tabbed (dark)
   ───────────────────────────────────────────────────────────── */

export function ShopBySpace(props: ShopRailProps) {
  const copy = SHOP.spaces;
  const [active, setActive] = useState<MarbleApplication>(copy.tabs[0].app);
  const tab = copy.tabs.find((t) => t.app === active) ?? copy.tabs[0];
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    copy.tabs.forEach((t) => {
      c[t.app] = MARBLE_LISTINGS.filter((l) => l.applications.includes(t.app)).length;
    });
    return c;
  }, [copy.tabs]);
  const items = useMemo(
    () => MARBLE_LISTINGS.filter((l) => l.applications.includes(active)),
    [active]
  );

  return (
    <ShopShell
      id="shop-spaces"
      tone="dark"
      eyebrow={copy.eyebrow}
      title={copy.title}
      accentWords={copy.accentWords}
      body={copy.body}
      giant={copy.giant}
      floaters={["udaipur-green", "honey-onyx", "statuario-venato"]}
    >
      <div className="site-container">
        <div
          role="tablist"
          aria-label="Shop by space"
          className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
        >
          {copy.tabs.map((t) => {
            const on = t.app === active;
            return (
              <button
                key={t.app}
                type="button"
                role="tab"
                id={`space-tab-${t.app}`}
                aria-selected={on}
                aria-controls="space-panel"
                onClick={() => setActive(t.app)}
                className={`relative inline-flex h-12 shrink-0 cursor-pointer items-center gap-2.5 rounded-full px-5 text-[12px] font-medium uppercase tracking-[0.18em] transition-colors duration-500 ${FOCUS_RING} ${
                  on ? "text-ink" : "text-cream/70 hover:text-cream"
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="space-tab-pill"
                    className="absolute inset-0 rounded-full bg-white"
                    transition={{ duration: 0.6, ease: EASE_EXPO }}
                  />
                )}
                {!on && <span className="absolute inset-0 rounded-full border border-cream/15" />}
                <span className="relative">{t.label}</span>
                <span
                  className={`relative text-[11px] tabular-nums ${on ? "text-plum" : "text-cream/40"}`}
                >
                  {pad2(counts[t.app])}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div id="space-panel" role="tabpanel" aria-labelledby={`space-tab-${active}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.5, ease: EASE_EXPO }}
          >
            <ProductRail
              {...props}
              tone="dark"
              label={tab.label}
              note={tab.note}
              items={items}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </ShopShell>
  );
}

/* ─────────────────────────────────────────────────────────────
   3 — Imported, Indian, Exotic (dark)
   ───────────────────────────────────────────────────────────── */

const EXOTIC_IDS = [
  "emerald-green-onyx",
  "honey-onyx",
  "rosso-levanto",
  "calacatta-gold",
  "nero-marquina-gold",
  "emperador-dark",
  "statuario-venato",
];

export function ShopByOrigin(props: ShopRailProps) {
  const copy = SHOP.origins;
  const imported = useMemo(() => MARBLE_LISTINGS.filter((l) => l.source === "Imported"), []);
  const indian = useMemo(() => MARBLE_LISTINGS.filter((l) => l.source === "Indian"), []);
  const exotic = useMemo(() => byId(EXOTIC_IDS), []);

  return (
    <ShopShell
      id="shop-origins"
      tone="dark"
      eyebrow={copy.eyebrow}
      title={copy.title}
      accentWords={copy.accentWords}
      body={copy.body}
      giant={copy.giant}
      floaters={["rosso-levanto", "babarmal-pink", "pietra-grey"]}
    >
      <ProductRail
        {...props}
        tone="dark"
        label={copy.rails.imported.label}
        note={copy.rails.imported.note}
        items={imported}
      />
      <ProductRail
        {...props}
        tone="dark"
        label={copy.rails.indian.label}
        note={copy.rails.indian.note}
        items={indian}
      />
      <ProductRail
        {...props}
        tone="dark"
        label={copy.rails.exotic.label}
        note={copy.rails.exotic.note}
        items={exotic}
      />
    </ShopShell>
  );
}
