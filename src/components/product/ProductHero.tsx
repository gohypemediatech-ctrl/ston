"use client";

import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  animate,
  motion,
} from "framer-motion";
import {
  ArrowRight,
  Calculator,
  Check,
  ChevronRight,
  Clock3,
  MapPin,
  Minus,
  Plus,
  Rotate3d,
  ShieldCheck,
  ZoomIn,
} from "lucide-react";
import { EASE_EXPO, Reveal, SplitReveal, StonButton, useReducedMotionSafe } from "@/components/fx";
import {
  MARBLE_LISTINGS,
  lotHref,
  nextListing,
  type MarbleListing,
} from "@/data/marbles";
import { PRODUCT } from "@/data/site";

const StoneViewer = dynamic(() => import("@/components/three/StoneViewer"), {
  ssr: false,
});

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";

/** Gold accent tuned for white sections (same as the home FAQ). */
export const ACCENT_LIGHT =
  "pr-[0.06em] pb-[0.24em] -mb-[0.24em] bg-[linear-gradient(100deg,#7a5c38_0%,#9a7748_30%,#8c6b43_50%,#6e2a49_72%,#7a5c38_100%)] bg-[length:220%_100%] bg-clip-text text-transparent animate-[vein-sheen_9s_cubic-bezier(0.22,1,0.36,1)_infinite] motion-reduce:animate-none";

export const inr = (n: number) => Math.round(n).toLocaleString("en-IN");
const pad2 = (n: number) => String(n).padStart(2, "0");

/** One merchandising badge per lot (same rules as the shop rails). */
export function lotBadge(item: MarbleListing): string | null {
  if (item.isNew) return "New arrival";
  if (item.availableSqFt < 10000) return "Limited lot";
  if (item.pricePerSqFt < 250) return "Best value";
  return null;
}

/* ─────────────────────────────────────────────────────────────
   Hero — sticky media stage + buy panel
   ───────────────────────────────────────────────────────────── */

export function ProductHero({
  listing,
  reserved,
  onReserve,
  ctaRef,
}: {
  listing: MarbleListing;
  reserved: boolean;
  onReserve: () => void;
  ctaRef: RefObject<HTMLDivElement | null>;
}) {
  const index = MARBLE_LISTINGS.findIndex((l) => l.id === listing.id);
  const next = nextListing(listing);

  return (
    <section
      id="top"
      className="relative overflow-x-clip bg-white pt-28 text-ink sm:pt-32"
    >
      {/* Ambient light: faint brand warmth on white */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-72 -top-40 h-[56rem] w-[56rem] rounded-full bg-[radial-gradient(circle,rgba(91,31,58,0.05),transparent_62%)]" />
        <div className="absolute -right-56 top-[40%] h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(circle,rgba(194,162,113,0.12),transparent_62%)]" />
      </div>

      <div className="site-container relative">
        {/* Breadcrumb + lot position */}
        <motion.div
          // lg:pr — the fixed side rail's badge sits over the right edge here
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 lg:pr-10"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: EASE_EXPO }}
        >
          <nav aria-label="Breadcrumb">
            <ol className="flex min-w-0 items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-ink/60">
              <li>
                <Link href="/" className={`rounded transition-colors hover:text-ink ${FOCUS_RING}`}>
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3 w-3" strokeWidth={1.6} />
              </li>
              <li>
                <Link href="/#shop" className={`rounded transition-colors hover:text-ink ${FOCUS_RING}`}>
                  Shop
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3 w-3" strokeWidth={1.6} />
              </li>
              <li aria-current="page" className="truncate text-ink/80">
                {listing.name}
              </li>
            </ol>
          </nav>
          <div className="flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.22em] text-ink/60">
            <span className="tabular-nums">
              Lot {pad2(index + 1)} / {pad2(MARBLE_LISTINGS.length)}
            </span>
            <Link
              href={lotHref(next.id)}
              className={`group inline-flex items-center gap-2 rounded text-ink/70 transition-colors hover:text-ink ${FOCUS_RING}`}
            >
              {PRODUCT.next}
              <ArrowRight
                aria-hidden="true"
                className="h-3.5 w-3.5 transition-transform duration-500 ease-expo group-hover:translate-x-1"
                strokeWidth={1.6}
              />
            </Link>
          </div>
        </motion.div>

        <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-20">
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-28">
              <MediaStage listing={listing} reserved={reserved} />
            </div>
          </div>
          <div className="lg:col-span-5">
            <BuyPanel
              listing={listing}
              reserved={reserved}
              onReserve={onReserve}
              ctaRef={ctaRef}
            />
          </div>
        </div>
        {/* The next section is white too: a hairline marks the break. */}
        <div aria-hidden="true" className="mt-16 h-px bg-ink/10 sm:mt-20 lg:mt-24" />
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   Media stage — 3D slab, zoomable close-up, stone in a space
   ───────────────────────────────────────────────────────────── */

interface Media {
  key: string;
  kind: "slab" | "close" | "space";
  label: string;
  src: string;
}

/** Falls back to the flat swatch if WebGL is unavailable. */
class ViewerBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function MediaStage({ listing, reserved }: { listing: MarbleListing; reserved: boolean }) {
  const reduce = useReducedMotionSafe();
  const stageRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);
  const tabs = PRODUCT.viewer.tabs;

  const media = useMemo<Media[]>(() => {
    const list: Media[] = [
      { key: "slab", kind: "slab", label: tabs.slab, src: listing.swatch },
      { key: "close", kind: "close", label: tabs.close, src: listing.swatch },
    ];
    const spaces = [listing.room, listing.image].filter(
      (src, i, arr): src is string =>
        Boolean(src) && src !== listing.swatch && arr.indexOf(src) === i
    );
    spaces.slice(0, 2).forEach((src, i) =>
      list.push({ key: `space-${i}`, kind: "space", label: i ? `${tabs.space} 2` : tabs.space, src })
    );
    return list;
  }, [listing, tabs]);

  const [activeKey, setActiveKey] = useState("slab");
  const active = media.find((m) => m.key === activeKey) ?? media[0];
  const badge = lotBadge(listing);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      rootMargin: "80px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const poster = (
    <Image
      src={listing.swatch}
      alt=""
      fill
      priority
      sizes="(min-width: 1024px) 56vw, 100vw"
      className="object-contain p-[12%]"
    />
  );

  return (
    <div>
      <motion.div
        ref={stageRef}
        className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-[linear-gradient(180deg,#f8f6f3_0%,#ebe7e1_100%)] ring-1 ring-ink/[0.07] sm:aspect-[5/4] lg:aspect-auto lg:h-[clamp(30rem,calc(100svh-17rem),48rem)]"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 60, rotateX: 10, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 1.4, delay: 0.1, ease: EASE_EXPO }}
        style={{ transformPerspective: 1600, transformOrigin: "50% 100%" }}
      >
        {/* Stage backdrop: plinth glow */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_38%,rgba(255,255,255,0.95),transparent_70%)]" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/[0.06] to-transparent" />
        </div>

        {/* 3D slab — stays mounted so switching back is instant */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            active.kind === "slab" ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          aria-hidden={active.kind !== "slab"}
        >
          <div
            className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
          >
            {poster}
          </div>
          <ViewerBoundary fallback={poster}>
            <StoneViewer
              listing={listing}
              active={inView && active.kind === "slab"}
              reduced={reduce}
              onReady={() => setReady(true)}
            />
          </ViewerBoundary>
        </div>

        {/* Image views */}
        <AnimatePresence initial={false}>
          {active.kind !== "slab" && (
            <motion.div
              key={active.key}
              className="absolute inset-0"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.06, rotateY: -8 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.35 } }}
              transition={{ duration: 0.9, ease: EASE_EXPO }}
              style={{ transformPerspective: 1400 }}
            >
              {active.kind === "close" ? (
                <ZoomImage src={active.src} alt={`${listing.name} — close-up of the stone face`} />
              ) : (
                <>
                  <motion.div
                    className="absolute inset-0"
                    initial={reduce ? false : { scale: 1.12 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 6, ease: "easeOut" }}
                  >
                    <Image
                      src={active.src}
                      alt={`${listing.name} — shown in a space`}
                      fill
                      sizes="(min-width: 1024px) 56vw, 100vw"
                      className="object-cover"
                    />
                  </motion.div>
                  <p className="absolute bottom-20 right-5 rounded-full bg-ink/75 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-cream/90 backdrop-blur-md sm:bottom-24">
                    Inspiration image
                  </p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Badges */}
        <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between gap-3 sm:inset-x-5 sm:top-5">
          <div className="flex flex-wrap gap-2">
            {badge && (
              <span className="inline-flex items-center rounded-full bg-ink px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-cream shadow-[0_10px_24px_-12px_rgba(14,13,12,0.6)]">
                {badge}
              </span>
            )}
            {reserved && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-ink">
                <Check aria-hidden="true" className="h-3 w-3" strokeWidth={2} />
                Reserved
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/85 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-ink/80 shadow-[0_10px_24px_-16px_rgba(14,13,12,0.4)] backdrop-blur-md">
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-[#8c6b43]" strokeWidth={1.6} />
            Quality inspected
          </span>
        </div>

        {/* Hint */}
        <AnimatePresence>
          {(active.kind === "slab" || active.kind === "close") && (
            <motion.p
              key={active.kind}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: EASE_EXPO }}
              className={`pointer-events-none absolute bottom-5 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-ink/10 bg-white/85 px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.2em] text-ink/80 shadow-[0_10px_24px_-16px_rgba(14,13,12,0.4)] backdrop-blur-md ${
                active.kind === "close" ? "hidden md:inline-flex" : ""
              }`}
            >
              {active.kind === "slab" ? (
                <Rotate3d aria-hidden="true" className="h-3.5 w-3.5 text-[#8c6b43]" strokeWidth={1.6} />
              ) : (
                <ZoomIn aria-hidden="true" className="h-3.5 w-3.5 text-[#8c6b43]" strokeWidth={1.6} />
              )}
              {active.kind === "slab" ? PRODUCT.viewer.hint : PRODUCT.viewer.zoomHint}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Thumbnails */}
      <div
        role="group"
        aria-label="Lot images"
        className="no-scrollbar -mx-2 mt-2 flex gap-3 overflow-x-auto p-2"
      >
        {media.map((m, i) => {
          const on = m.key === active.key;
          return (
            <motion.button
              key={m.key}
              type="button"
              aria-pressed={on}
              onClick={() => setActiveKey(m.key)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 + i * 0.07, ease: EASE_EXPO }}
              className={`group flex shrink-0 cursor-pointer items-center gap-3 rounded-full border py-1.5 pl-1.5 pr-4 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-500 ${FOCUS_RING} ${
                on
                  ? "border-ink/70 bg-white text-ink shadow-[0_12px_26px_-18px_rgba(14,13,12,0.5)]"
                  : "border-ink/10 text-ink/60 hover:border-ink/30 hover:text-ink"
              }`}
            >
              <span className="relative h-10 w-10 overflow-hidden rounded-full ring-1 ring-ink/10">
                <Image src={m.src} alt="" fill sizes="40px" className="object-cover" />
                {m.kind === "slab" && (
                  <span className="absolute inset-0 grid place-items-center bg-ink/45">
                    <Rotate3d aria-hidden="true" className="h-4 w-4 text-cream" strokeWidth={1.6} />
                  </span>
                )}
              </span>
              {m.label}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

/** Close-up that zooms toward the pointer (mouse); plain image on touch. */
function ZoomImage({ src, alt }: { src: string; alt: string }) {
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    });
  };
  return (
    <div
      className="absolute inset-0 cursor-zoom-in overflow-hidden"
      onPointerMove={onMove}
      onPointerLeave={() => setZoom(null)}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 56vw, 100vw"
        className="object-cover transition-transform duration-500 ease-expo"
        style={{
          transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "50% 50%",
          transform: zoom ? "scale(2.1)" : "scale(1)",
        }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Buy panel — title, price, estimator, reserve
   ───────────────────────────────────────────────────────────── */

const APP_LABEL: Record<string, string> = {
  Kitchen: "Kitchens",
  Floor: "Floors",
  Stairs: "Staircases",
  Wall: "Walls",
};

function BuyPanel({
  listing,
  reserved,
  onReserve,
  ctaRef,
}: {
  listing: MarbleListing;
  reserved: boolean;
  onReserve: () => void;
  ctaRef: RefObject<HTMLDivElement | null>;
}) {
  const words = listing.name.split(" ");
  const city = listing.vendor.city.split(",")[0];

  return (
    <div className="lg:pt-2">
      <Reveal delay={0.25} y={20}>
        <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 text-[#8c6b43]">
          <span>{listing.source}</span>
          <span aria-hidden="true" className="text-ink/25">/</span>
          <span className="text-ink/65">{listing.origin}</span>
        </p>
      </Reveal>

      <SplitReveal
        as="h1"
        immediate
        delay={0.35}
        text={listing.name}
        accentWords={words.length > 1 ? [words.length - 1] : []}
        accentClassName={ACCENT_LIGHT}
        className="mt-5 text-balance font-display text-[clamp(2.4rem,3.9vw,4.1rem)] font-light leading-[0.96] tracking-[-0.02em] text-ink"
      />

      <Reveal delay={0.55} y={24}>
        <p className="mt-5 text-[13px] font-medium uppercase tracking-[0.2em] text-ink/60">
          {listing.finish} · {listing.thickness} · For{" "}
          {listing.applications.map((a) => APP_LABEL[a] ?? a).join(", ").toLowerCase()}
        </p>
        <p className="mt-5 max-w-xl text-[15px] font-light leading-relaxed text-ink/70 sm:text-base">
          {listing.description}
        </p>
      </Reveal>

      {/* Price */}
      <Reveal delay={0.65} y={30} tilt>
        <div className="mt-9 rounded-[22px] border border-ink/[0.08] bg-[#faf8f5] p-6 sm:p-7">
          <dl className="grid grid-cols-[1fr_auto] items-end gap-6 font-sans lining-nums tabular-nums">
            <div>
              <dt className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-ink/60">
                Lot price
              </dt>
              <dd className="mt-3 whitespace-nowrap text-[2.25rem] font-medium leading-none tracking-[-0.02em] text-ink sm:text-[2.5rem]">
                ₹{inr(listing.pricePerSqFt)}
                <span className="ml-1.5 text-[14px] font-normal tracking-normal text-ink/60">
                  / sq.ft
                </span>
              </dd>
            </div>
            <div className="text-right">
              <dt className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-ink/60">
                In stock
              </dt>
              <dd className="mt-3 whitespace-nowrap text-[15px] text-ink/80">
                {inr(listing.availableSqFt)} sq.ft
              </dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-wrap gap-2 border-t border-ink/10 pt-5">
            {listing.vendor.gstVerified && (
              <Chip>
                <Check aria-hidden="true" className="h-3.5 w-3.5 text-[#8c6b43]" strokeWidth={2} />
                Verified vendor
              </Chip>
            )}
            <Chip>
              <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-[#8c6b43]" strokeWidth={1.6} />
              Yard in {city}
            </Chip>
            <Chip>Min. order {inr(listing.vendor.minOrderSqFt)} sq.ft</Chip>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.75} y={30}>
        <Estimator listing={listing} />
      </Reveal>

      {/* Reserve */}
      <Reveal delay={0.85} y={30}>
        <div ref={ctaRef} className="mt-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <StonButton
              variant={reserved ? "ink" : "plum"}
              size="lg"
              magnetic={false}
              onClick={onReserve}
              className="w-full"
            >
              {reserved ? "View reservation" : "Reserve this lot"}
            </StonButton>
            <StonButton
              variant="ghost-ink"
              size="lg"
              magnetic={false}
              href="#contact"
              className="w-full"
            >
              Talk to an expert
            </StonButton>
          </div>
          <p className="mt-4 flex items-center gap-2 text-[12.5px] text-ink/60">
            <Clock3 aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#8c6b43]" strokeWidth={1.6} />
            {reserved
              ? "Held for you for 48 hours — your expert will be in touch."
              : "Free 48-hour hold. No advance payment at this step."}
          </p>
        </div>
      </Reveal>

      {/* Assurances */}
      <Reveal delay={0.95} y={30}>
        <ul className="mt-9 divide-y divide-ink/10 border-y border-ink/10">
          {PRODUCT.assurances.map((a, i) => {
            const Icon = [ShieldCheck, Clock3, MapPin][i] ?? ShieldCheck;
            return (
              <li key={a.title} className="flex gap-4 py-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/15 text-[#8c6b43]">
                  <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
                </span>
                <div>
                  <p className="text-[14px] font-medium text-ink">{a.title}</p>
                  <p className="mt-1 text-[13px] font-light leading-relaxed text-ink/60">{a.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </div>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-ink/[0.12] px-3 text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink/70">
      {children}
    </span>
  );
}

/* ── Area estimator ──────────────────────────────────────────────────── */

function Estimator({ listing }: { listing: MarbleListing }) {
  const copy = PRODUCT.estimator;
  const min = listing.vendor.minOrderSqFt;
  const [area, setArea] = useState(() => Math.max(500, min));
  const [wastage, setWastage] = useState(true);
  const billable = Math.ceil(area * (wastage ? 1.1 : 1));
  const total = billable * listing.pricePerSqFt;

  const step = (dir: 1 | -1) => setArea((a) => Math.max(0, Math.round((a + dir * 50) / 50) * 50));

  return (
    <div className="mt-4 rounded-[22px] border border-ink/10 p-6 sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <p className="eyebrow text-[#8c6b43]">{copy.title}</p>
        <Calculator aria-hidden="true" className="h-4 w-4 text-ink/40" strokeWidth={1.5} />
      </div>

      <label htmlFor="lot-area" className="mt-5 block text-[13px] text-ink/65">
        {copy.area}
        <span className="sr-only"> (sq.ft)</span>
      </label>
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Decrease area by 50 sq.ft"
          className={`grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-full border border-ink/15 text-ink/80 transition-colors hover:border-ink hover:text-ink ${FOCUS_RING}`}
        >
          <Minus aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
        </button>
        <div className="relative flex-1">
          <input
            id="lot-area"
            type="number"
            inputMode="numeric"
            min={0}
            step={50}
            aria-describedby="lot-area-warning"
            value={area || ""}
            placeholder="0"
            onChange={(e) => {
              const v = Number(e.target.value);
              setArea(Number.isFinite(v) ? Math.max(0, Math.min(1_000_000, v)) : 0);
            }}
            className="h-12 w-full rounded-full border border-ink/15 bg-transparent px-5 pr-16 text-center font-sans text-[16px] tabular-nums text-ink outline-none transition-colors [appearance:textfield] focus:border-gold [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-[12px] text-ink/60">
            sq.ft
          </span>
        </div>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Increase area by 50 sq.ft"
          className={`grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-full border border-ink/15 text-ink/80 transition-colors hover:border-ink hover:text-ink ${FOCUS_RING}`}
        >
          <Plus aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
        </button>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={wastage}
        onClick={() => setWastage((w) => !w)}
        className={`mt-4 flex cursor-pointer items-center gap-3 rounded-full text-left text-[13px] text-ink/70 ${FOCUS_RING}`}
      >
        <span
          aria-hidden="true"
          className={`relative h-6 w-10 shrink-0 rounded-full transition-colors duration-500 ${
            wastage ? "bg-gold" : "bg-ink/15"
          }`}
        >
          <motion.span
            className="absolute top-1 h-4 w-4 rounded-full bg-ink"
            animate={{ left: wastage ? 20 : 4 }}
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
          />
        </span>
        {copy.wastage}
      </button>

      <div className="mt-5 flex items-end justify-between gap-4 border-t border-ink/10 pt-5 font-sans lining-nums tabular-nums">
        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-ink/60">
            {copy.total}
          </p>
          <p
            aria-hidden="true"
            className="mt-2 whitespace-nowrap text-[1.75rem] font-medium leading-none tracking-[-0.01em] text-ink"
          >
            ₹<AnimatedNumber value={total} />
          </p>
          {/* The counting digits are visual; this is what is announced. */}
          <p className="sr-only" aria-live="polite">
            ₹{inr(total)} for {inr(billable)} sq.ft
          </p>
        </div>
        <p aria-hidden="true" className="text-right text-[12px] leading-relaxed text-ink/65">
          {inr(billable)} sq.ft
          <br />× ₹{inr(listing.pricePerSqFt)}
        </p>
      </div>

      <div id="lot-area-warning" aria-live="polite">
      <AnimatePresence initial={false}>
        {(area > 0 && billable < min) || billable > listing.availableSqFt ? (
          <motion.p
            key={billable < min ? "min" : "stock"}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: EASE_EXPO }}
            className="overflow-hidden text-[12.5px] leading-relaxed text-plum"
          >
            <span className="block pt-3">
              {billable < min ? copy.belowMin(min) : copy.overStock(listing.availableSqFt)}
            </span>
          </motion.p>
        ) : null}
      </AnimatePresence>
      </div>

      <p className="mt-3 text-[12px] leading-relaxed text-ink/60">{copy.note}</p>
    </div>
  );
}

function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const controls = animate(shown.current, value, {
      duration: 0.7,
      ease: EASE_EXPO,
      onUpdate: (v) => {
        shown.current = v;
        el.textContent = inr(v);
      },
    });
    return () => controls.stop();
  }, [value]);
  return <span ref={ref}>{inr(value)}</span>;
}
