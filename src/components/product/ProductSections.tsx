"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, Building2, Check, Lock, Plus } from "lucide-react";
import {
  EASE_EXPO,
  ParallaxImage,
  Reveal,
  SPRING_SCROLL,
  SplitReveal,
  StonButton,
  TiltCard,
  useReducedMotionSafe,
} from "@/components/fx";
import { ProductRail } from "@/components/sections/ShopRails";
import {
  lotHref,
  nextListing,
  relatedListings,
  type MarbleListing,
} from "@/data/marbles";
import { FAQS, PRODUCT } from "@/data/site";
import { ACCENT_LIGHT, inr } from "./ProductHero";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";

const pad2 = (n: number) => String(n).padStart(2, "0");


/* ─────────────────────────────────────────────────────────────
   1 — Up close: the slab rises from the floor to face you.
   Desktop pins it for a long scroll; below lg it is a normal
   section (pinning a tall slab on a phone fights the nav and
   the buy bar), with the slab rising as it scrolls into view.
   ───────────────────────────────────────────────────────────── */

type SlabMotion = {
  rotateX: MotionValue<number>;
  rotateZ: MotionValue<number>;
  scale: MotionValue<number>;
  y: MotionValue<string>;
  imgY: MotionValue<string>;
  glare: MotionValue<string>;
  shadowScale: MotionValue<number>;
  shadowOpacity: MotionValue<number>;
};

function useSlabMotion(p: MotionValue<number>, settle: number): SlabMotion {
  return {
    rotateX: useTransform(p, [0, settle], [62, 0]),
    rotateZ: useTransform(p, [0, settle], [-12, 0]),
    scale: useTransform(
      p,
      settle < 1 ? [0, settle, 1] : [0, 1],
      settle < 1 ? [0.7, 1, 1.05] : [0.7, 1],
    ),
    y: useTransform(p, [0, settle], ["14%", "0%"]),
    imgY: useTransform(p, [0, 1], ["-6%", "6%"]),
    glare: useTransform(p, [0, 1], ["-60%", "160%"]),
    shadowScale: useTransform(p, [0, settle], [0.6, 1]),
    shadowOpacity: useTransform(p, [0, settle], [0.25, 0.55]),
  };
}

function SlabVisual({
  listing,
  m,
  className,
}: {
  listing: MarbleListing;
  /** null = reduced motion: the slab simply stands upright. */
  m: SlabMotion | null;
  className: string;
}) {
  return (
    <div className={`relative mx-auto ${className}`} style={{ perspective: 1500 }}>
      {/* Floor shadow */}
      <motion.div
        aria-hidden="true"
        className="absolute -bottom-10 left-[8%] right-[8%] h-16 rounded-[50%] bg-ink blur-2xl"
        style={m ? { scale: m.shadowScale, opacity: m.shadowOpacity } : { opacity: 0.4 }}
      />
      <motion.div
        className="relative"
        style={
          m
            ? {
                rotateX: m.rotateX,
                rotateZ: m.rotateZ,
                scale: m.scale,
                y: m.y,
                transformStyle: "preserve-3d",
                transformOrigin: "50% 100%",
              }
            : undefined
        }
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] shadow-[0_60px_90px_-40px_rgba(14,13,12,0.6)] ring-1 ring-ink/10">
          <motion.div className="absolute -inset-[8%]" style={m ? { y: m.imgY } : undefined}>
            <Image
              src={listing.swatch}
              alt={`${listing.name} — the stone face up close`}
              fill
              sizes="(min-width: 1024px) 34vw, 84vw"
              className="object-cover"
            />
          </motion.div>
          {/* Polished sheen sweeping across with scroll */}
          {listing.finish === "Polished" && m && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent mix-blend-soft-light"
              style={{ left: m.glare }}
            />
          )}
        </div>
        {/* Slab edge — reads as thickness while the slab is tilted back */}
        <div
          aria-hidden="true"
          className="absolute inset-x-[1.5%] top-full h-[14px] origin-top overflow-hidden rounded-b-[6px]"
          style={{ transform: "rotateX(-90deg)" }}
        >
          <Image src={listing.swatch} alt="" fill sizes="400px" className="object-cover brightness-[0.62]" />
        </div>
      </motion.div>
    </div>
  );
}

export function UpClose({ listing }: { listing: MarbleListing }) {
  const city = listing.vendor.city.split(",")[0];
  const facts = [
    { k: "Finish", v: listing.finish },
    { k: "Thickness", v: listing.thickness },
    { k: "Quarried in", v: listing.origin },
    { k: "Yard", v: city },
  ];
  // Both layouts are in the markup; CSS shows one, so there is nothing to
  // hydrate differently and no layout jump when the viewport is measured.
  return (
    <div id="up-close" className="relative bg-white text-ink">
      <UpClosePinned listing={listing} facts={facts} />
      <UpCloseFlow listing={listing} facts={facts} />
    </div>
  );
}

type Facts = { k: string; v: string }[];

function UpClosePinned({ listing, facts }: { listing: MarbleListing; facts: Facts }) {
  // Branches markup, so it must match the server render during hydration.
  const reduce = useReducedMotionSafe();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, SPRING_SCROLL);
  const m = useSlabMotion(p, 0.55);
  const giantX = useTransform(p, [0, 1], ["6%", "-38%"]);

  return (
    <section
      ref={ref}
      aria-labelledby="up-close-title"
      className={`relative hidden lg:block ${reduce ? "overflow-x-clip py-36" : "h-[230vh]"}`}
    >
      <div className={reduce ? "" : "sticky top-0 flex h-svh items-center overflow-hidden"}>
        {/* Giant outlined name drifting with scroll */}
        {!reduce && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[12%] select-none">
            <motion.p
              style={{ x: giantX }}
              className="text-outline-ink whitespace-nowrap font-display text-[clamp(6rem,16vw,17rem)] font-light leading-none tracking-[-0.02em] opacity-50"
            >
              {listing.name} — {listing.name}
            </motion.p>
          </div>
        )}

        <div className="site-container relative grid w-full grid-cols-12 items-center gap-14">
          <CloseUpCopy
            titleId="up-close-title"
            facts={facts}
            progress={reduce ? null : p}
            className="col-span-5"
          />
          <div className="col-span-7">
            <SlabVisual
              listing={listing}
              m={reduce ? null : m}
              className="w-[min(34vw,34rem,calc((100svh_-_14rem)*0.8))]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function UpCloseFlow({ listing, facts }: { listing: MarbleListing; facts: Facts }) {
  const reduce = useReducedMotionSafe();
  const visualRef = useRef<HTMLDivElement>(null);
  // 0 as the slab's top enters, 1 once its centre is a little above mid-screen.
  const { scrollYProgress } = useScroll({ target: visualRef, offset: ["start end", "center 55%"] });
  const p = useSpring(scrollYProgress, SPRING_SCROLL);
  const m = useSlabMotion(p, 1);

  return (
    <section
      aria-labelledby="up-close-title-flow"
      className="relative overflow-x-clip py-24 sm:py-32 lg:hidden"
    >
      <div className="site-container grid gap-16 sm:gap-20">
        <CloseUpCopy titleId="up-close-title-flow" facts={facts} progress={null} />
        <div ref={visualRef} className="pb-10">
          <SlabVisual listing={listing} m={reduce ? null : m} className="w-[min(84vw,26rem)] sm:w-[min(64vw,30rem)]" />
        </div>
      </div>
    </section>
  );
}

function CloseUpCopy({
  titleId,
  facts,
  progress,
  className,
}: {
  titleId: string;
  facts: Facts;
  progress: MotionValue<number> | null;
  className?: string;
}) {
  const copy = PRODUCT.closeUp;
  const still = useMotionValue(1);
  const boxOpacity = useTransform(progress ?? still, [0.26, 0.34], [0, 1]);
  return (
    <div className={className}>
      <Reveal>
        <p className="eyebrow text-plum">{copy.eyebrow}</p>
      </Reveal>
      <SplitReveal
        as="h2"
        id={titleId}
        text={copy.title}
        accentWords={[1]}
        accentClassName={ACCENT_LIGHT}
        className="mt-5 text-balance font-display text-[clamp(2.05rem,3.3vw,3.25rem)] font-light leading-[0.98] tracking-[-0.02em] text-ink"
      />
      <Reveal delay={0.1}>
        <p className="mt-5 max-w-md text-[15px] font-light leading-relaxed text-ink/70 sm:text-base">
          {copy.body}
        </p>
      </Reveal>
      <motion.dl
        className="mt-8 grid max-w-md grid-cols-2 overflow-hidden rounded-[18px] bg-white ring-1 ring-ink/10"
        style={progress ? { opacity: boxOpacity } : undefined}
      >
        {facts.map((f, i) => (
          <Fact key={f.k} fact={f} index={i} progress={progress} />
        ))}
      </motion.dl>
    </div>
  );
}

function Fact({
  fact,
  index,
  progress,
}: {
  fact: { k: string; v: string };
  index: number;
  progress: MotionValue<number> | null;
}) {
  const start = 0.32 + index * 0.06;
  const still = useMotionValue(1);
  const source = progress ?? still;
  const opacity = useTransform(source, [start, start + 0.12], [0, 1]);
  const y = useTransform(source, [start, start + 0.12], [18, 0]);
  return (
    <motion.div
      className={`border-ink/10 px-5 py-4 ${index % 2 ? "border-l" : ""} ${index > 1 ? "border-t" : ""}`}
      style={progress ? { opacity, y } : undefined}
    >
      <dt className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-ink/60">{fact.k}</dt>
      <dd className="mt-1.5 truncate text-[15px] text-ink">{fact.v}</dd>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────
   2 — Specification sheet + finish guide (dark)
   ───────────────────────────────────────────────────────────── */

const APP_LABEL: Record<string, string> = {
  Kitchen: "Kitchens",
  Floor: "Floors",
  Stairs: "Staircases",
  Wall: "Walls & features",
};

export function SpecSheet({ listing }: { listing: MarbleListing }) {
  const v = listing.vendor;
  const rows = [
    { k: "Stone", v: listing.name },
    { k: "Origin", v: listing.origin },
    { k: "Source", v: listing.source === "Imported" ? "Imported" : "Indian quarry" },
    { k: "Finish", v: listing.finish },
    { k: "Thickness", v: listing.thickness },
    { k: "Best for", v: listing.applications.map((a) => APP_LABEL[a] ?? a).join(", ") },
    { k: "Lot price", v: `₹${inr(listing.pricePerSqFt)} / sq.ft` },
    { k: "In stock", v: `${inr(listing.availableSqFt)} sq.ft` },
    { k: "Minimum order", v: `${inr(v.minOrderSqFt)} sq.ft` },
    { k: "Yard", v: v.city },
    {
      k: "Vendor",
      v: `${v.yearsInBusiness} years in business${v.gstVerified ? " · GST verified" : ""}`,
    },
  ];
  const copy = PRODUCT.specs;

  return (
    <section id="specs" className="relative overflow-x-clip bg-ink py-24 text-cream sm:py-32 lg:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-60 top-[12%] h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(circle,rgba(91,31,58,0.4),transparent_62%)]" />
      </div>

      <div className="site-container relative grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow text-gold">{copy.eyebrow}</p>
          </Reveal>
          <SplitReveal
            as="h2"
            text={copy.title}
            accentWords={[3]}
            className="mt-5 font-display text-[clamp(2.05rem,3.3vw,3.25rem)] font-light leading-[0.98] tracking-[-0.02em] text-cream"
          />

          {/* Finish guide */}
          <Reveal delay={0.15} tilt className="mt-10">
            <TiltCard max={7} hoverScale={1.01} className="rounded-[24px]">
              <div className="relative overflow-hidden rounded-[24px] border border-cream/10 bg-onyx p-6 sm:p-7" style={{ transformStyle: "preserve-3d" }}>
                <div className="flex items-center gap-5" style={{ transform: "translateZ(30px)" }}>
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-[10px] shadow-[0_20px_40px_-18px_rgba(0,0,0,0.9)] ring-1 ring-cream/10">
                    <Image src={listing.swatch} alt="" fill sizes="64px" className="object-cover" />
                    <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.35),transparent_50%)]" />
                  </div>
                  <div>
                    <p className="eyebrow text-cream/55">About the finish</p>
                    <p className="mt-2 font-display text-[1.75rem] font-light leading-none text-cream">
                      {listing.finish}
                    </p>
                  </div>
                </div>
                <p className="mt-5 text-[14px] font-light leading-relaxed text-cream/65" style={{ transform: "translateZ(18px)" }}>
                  {PRODUCT.finishes[listing.finish]}
                </p>
              </div>
            </TiltCard>
          </Reveal>
        </div>

        <dl className="border-t border-cream/10 lg:col-span-7">
          {rows.map((r, i) => (
            <Reveal key={r.k} delay={Math.min(i, 8) * 0.04} y={24}>
              <div className="grid grid-cols-[minmax(7.5rem,38%)_1fr] gap-6 border-b border-cream/10 py-4 sm:py-5">
                <dt className="text-[11px] font-medium uppercase tracking-[0.22em] text-cream/55">
                  {r.k}
                </dt>
                <dd className="text-[15px] text-cream/90 sm:text-base">{r.v}</dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   3 — Where it works (light): rooms this lot suits
   ───────────────────────────────────────────────────────────── */

export function WhereItWorks({ listing }: { listing: MarbleListing }) {
  const copy = PRODUCT.spaces;
  const items = listing.applications.map((a) => ({ app: a, ...copy.items[a] }));
  const odd = items.length % 2 === 1;

  return (
    <section id="where" className="relative overflow-x-clip bg-white py-24 text-ink sm:py-32 lg:py-36">
      <div className="site-container grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <p className="eyebrow text-plum">{copy.eyebrow}</p>
            </Reveal>
            <SplitReveal
              as="h2"
              text={copy.title}
              accentWords={[4, 5]}
              accentClassName={ACCENT_LIGHT}
              className="mt-5 text-balance font-display text-[clamp(2.05rem,3vw,3.05rem)] font-light leading-[0.98] tracking-[-0.02em] text-ink"
            />
            <Reveal delay={0.1}>
              <p className="mt-5 max-w-sm text-[15px] font-light leading-relaxed text-ink/70">
                {listing.name} in a {listing.finish.toLowerCase()} finish, {listing.thickness} thick
                {" — "}suited to {items.map((i) => i.label.toLowerCase()).join(", ")}.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:col-span-8">
          {items.map((item, i) => {
            const wide = odd && i === items.length - 1;
            return (
              <Reveal
                key={item.app}
                tilt
                y={70}
                delay={(i % 2) * 0.12}
                className={wide ? "sm:col-span-2" : undefined}
              >
                <TiltCard max={6} hoverScale={1.015} className="group/space rounded-[24px]">
                  <article
                    className="relative overflow-hidden rounded-[24px] bg-ink shadow-[0_40px_70px_-44px_rgba(14,13,12,0.6)] ring-1 ring-ink/[0.06]"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <ParallaxImage
                      src={item.image}
                      alt=""
                      strength={0.1}
                      sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
                      className={wide ? "aspect-[16/9]" : "aspect-[4/5]"}
                      imgClassName="grayscale-[0.92] transition-transform duration-[1400ms] ease-expo group-hover/space:scale-[1.05]"
                    />
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-ink/70 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-cream backdrop-blur-md sm:left-5 sm:top-5">
                      Room inspiration
                    </span>
                    <div
                      className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 sm:inset-x-6 sm:bottom-6"
                      style={{ transform: "translateZ(40px)" }}
                    >
                      <div>
                        <p className="eyebrow text-gold-soft">{pad2(i + 1)}</p>
                        <h3 className="mt-2 font-display text-[1.75rem] font-light leading-none text-cream">
                          {item.label}
                        </h3>
                        <p className="mt-2 text-[13.5px] font-light text-cream/70">{item.body}</p>
                      </div>
                      <span className="flex shrink-0 flex-col items-center gap-2">
                        <span className="relative h-[4.5rem] w-14 overflow-hidden rounded-[10px] shadow-[0_16px_30px_-12px_rgba(0,0,0,0.9)] ring-2 ring-white/30 sm:h-20 sm:w-16">
                          <Image src={listing.swatch} alt="" fill sizes="64px" className="object-cover" />
                        </span>
                        <span className="text-[9.5px] font-medium uppercase tracking-[0.2em] text-cream/80">This lot</span>
                      </span>
                    </div>
                  </article>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   4 — Quarry to site + the vendor (dark)
   ───────────────────────────────────────────────────────────── */

export function LotJourney({
  listing,
  reserved,
  onReserve,
}: {
  listing: MarbleListing;
  reserved: boolean;
  onReserve: () => void;
}) {
  const reduce = useReducedMotionSafe();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 60%"] });
  const draw = useSpring(scrollYProgress, SPRING_SCROLL);
  const copy = PRODUCT.journey;
  const v = listing.vendor;

  const route = [
    { k: "Quarry", v: listing.origin },
    { k: "Vendor yard", v: v.city },
    { k: "Your site", v: "Anywhere in India" },
  ];

  return (
    <section id="journey" className="relative overflow-hidden bg-ink py-24 text-cream sm:py-32 lg:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <ParallaxImage src="/images/quarry-banner.jpg" alt="" strength={0.14} className="absolute inset-0 opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/70 to-ink" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_30%,rgba(91,31,58,0.4),transparent_70%)]" />
      </div>

      <div className="site-container relative">
        <div className="max-w-3xl">
          <Reveal>
            <p className="eyebrow text-gold">{copy.eyebrow}</p>
          </Reveal>
          <SplitReveal
            as="h2"
            text={copy.title}
            accentWords={[3, 4]}
            className="mt-5 font-display text-[clamp(2.05rem,3.45vw,3.4rem)] font-light leading-[0.98] tracking-[-0.02em] text-cream"
          />
        </div>

        {/* Route */}
        <div ref={ref} className="relative mt-14 sm:mt-16">
          <div aria-hidden="true" className="absolute left-[5px] top-2 h-[calc(100%-1rem)] w-px bg-cream/10 sm:left-0 sm:top-[5px] sm:h-px sm:w-full">
            <motion.span
              className="absolute inset-0 origin-top bg-gold sm:hidden"
              style={reduce ? undefined : { scaleY: draw }}
            />
            <motion.span
              className="absolute inset-0 hidden origin-left bg-gold sm:block"
              style={reduce ? undefined : { scaleX: draw }}
            />
          </div>
          <ol className="relative grid gap-8 sm:grid-cols-3 sm:gap-6">
            {route.map((r, i) => (
              <Reveal key={r.k} as="li" delay={i * 0.12} y={24} className="relative pl-8 sm:pl-0 sm:pt-8">
                <span aria-hidden="true" className="absolute left-0 top-1 h-[11px] w-[11px] rounded-full bg-gold shadow-[0_0_16px_rgba(194,162,113,0.8)] sm:top-0" />
                <p className="eyebrow text-cream/55">{r.k}</p>
                <p className="mt-2 font-display text-[1.75rem] font-light leading-tight text-cream">{r.v}</p>
              </Reveal>
            ))}
          </ol>
        </div>

        {/* Steps */}
        <ol className="mt-16 grid gap-5 sm:mt-20 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {copy.steps.map((s, i) => (
            <Reveal key={s.title} as="li" tilt delay={i * 0.08} y={50}>
              <div className="h-full rounded-[22px] border border-cream/10 bg-white/[0.03] p-6 backdrop-blur-sm sm:p-7">
                <p className="font-display text-[2.6rem] font-light leading-none lining-nums text-vein">{pad2(i + 1)}</p>
                <h3 className="mt-6 text-[16px] font-medium text-cream">{s.title}</h3>
                <p className="mt-2 text-[13.5px] font-light leading-relaxed text-cream/60">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        {/* Vendor */}
        <Reveal tilt y={60} className="mt-6">
          <div className="grid gap-8 rounded-[26px] border border-gold/20 bg-gradient-to-br from-white/[0.06] to-white/[0.01] p-6 sm:p-9 lg:grid-cols-12 lg:items-center">
            <div className="flex gap-5 lg:col-span-7">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-gold/30 text-gold">
                <Building2 aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
              </span>
              <div>
                <p className="eyebrow text-gold">{PRODUCT.vendor.eyebrow}</p>
                <p className="mt-2 font-display text-[1.75rem] font-light leading-tight text-cream">
                  Verified yard in {v.city}
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {v.gstVerified && (
                    <li className="inline-flex h-8 items-center gap-1.5 rounded-full border border-cream/12 px-3 text-[10.5px] font-medium uppercase tracking-[0.18em] text-cream/70">
                      <Check aria-hidden="true" className="h-3.5 w-3.5 text-gold" strokeWidth={2} />
                      GST verified
                    </li>
                  )}
                  <li className="inline-flex h-8 items-center rounded-full border border-cream/12 px-3 text-[10.5px] font-medium uppercase tracking-[0.18em] text-cream/70">
                    {v.yearsInBusiness} years in business
                  </li>
                  <li className="inline-flex h-8 items-center rounded-full border border-cream/12 px-3 text-[10.5px] font-medium uppercase tracking-[0.18em] text-cream/70">
                    Min. {inr(v.minOrderSqFt)} sq.ft
                  </li>
                </ul>
              </div>
            </div>
            <div className="flex flex-col gap-4 lg:col-span-5 lg:items-end lg:text-right">
              <p className="flex items-start gap-2 text-[13.5px] leading-relaxed text-cream/60 lg:max-w-xs lg:justify-end">
                {reserved ? (
                  <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={2} />
                ) : (
                  <Lock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.6} />
                )}
                {reserved ? "Reserved — the vendor desk is open in your reservation." : PRODUCT.vendor.locked}
              </p>
              <StonButton variant={reserved ? "cream" : "plum"} onClick={onReserve} magnetic={false}>
                {reserved ? "Open vendor desk" : "Reserve this lot"}
              </StonButton>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   5 — FAQ (light)
   ───────────────────────────────────────────────────────────── */

const LOT_FAQ = [0, 2, 4, 5].map((i) => FAQS[i]).filter(Boolean);

export function LotFaq() {
  const [open, setOpen] = useState<number | null>(0);
  const copy = PRODUCT.faq;
  return (
    <section id="lot-faq" className="relative bg-white py-24 text-ink sm:py-32 lg:py-36">
      <div className="site-container grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <Reveal>
            <p className="eyebrow text-plum">{copy.eyebrow}</p>
          </Reveal>
          <SplitReveal
            as="h2"
            text={copy.title}
            accentWords={[2]}
            accentClassName={ACCENT_LIGHT}
            className="mt-5 font-display text-[clamp(2.05rem,3vw,3.05rem)] font-light leading-[0.98] tracking-[-0.02em] text-ink"
          />
          <Reveal delay={0.1} className="mt-8">
            <StonButton href="#contact" variant="ghost-ink">
              Talk to an expert
            </StonButton>
          </Reveal>
        </div>
        <ul className="border-t border-ink/10 lg:col-span-8">
          {LOT_FAQ.map((f, i) => {
            const on = open === i;
            const id = `lot-faq-${i}`;
            return (
              <Reveal as="li" key={f.q} delay={i * 0.05} y={24} className="border-b border-ink/10">
                <h3>
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls={on ? id : undefined}
                    onClick={() => setOpen(on ? null : i)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left ${FOCUS_RING}`}
                  >
                    <span className="font-display text-[1.4rem] font-light leading-tight text-ink sm:text-[1.6rem]">
                      {f.q}
                    </span>
                    <span
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-[transform,background-color,color,border-color] duration-500 ease-expo ${
                        on ? "rotate-45 border-ink bg-ink text-cream" : "border-ink/15 text-ink"
                      }`}
                    >
                      <Plus aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      id={id}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.55, ease: EASE_EXPO }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-7 text-[15px] font-light leading-relaxed text-ink/70">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   6 — Related lots rail (dark)
   ───────────────────────────────────────────────────────────── */

export function RelatedLots({
  listing,
  reservedIds,
}: {
  listing: MarbleListing;
  reservedIds: string[];
}) {
  const items = useMemo(() => relatedListings(listing, 8), [listing]);
  const copy = PRODUCT.related;
  return (
    <section id="related" className="relative overflow-x-clip bg-ink pb-10 pt-24 text-cream sm:pb-14 sm:pt-32 lg:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-60 top-[20%] h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(circle,rgba(91,31,58,0.42),transparent_62%)]" />
      </div>
      <div className="site-container relative">
        <Reveal>
          <p className="eyebrow text-gold">{copy.eyebrow}</p>
        </Reveal>
        <SplitReveal
          as="h2"
          text={copy.title}
          accentWords={[4]}
          className="mt-5 max-w-3xl font-display text-[clamp(2.05rem,3.45vw,3.4rem)] font-light leading-[0.98] tracking-[-0.02em] text-cream"
        />
        <Reveal delay={0.1}>
          <p className="mt-5 max-w-xl text-[15px] font-light leading-relaxed text-cream/60">{copy.body}</p>
        </Reveal>
      </div>
      <div className="relative mt-12 sm:mt-16">
        <ProductRail
          tone="dark"
          label="Similar lots"
          note="Similar look & price"
          items={items}
          unlockedIds={reservedIds}
        />
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   7 — Next lot (light): editorial hand-off to the next stone
   ───────────────────────────────────────────────────────────── */

export function NextLot({ listing }: { listing: MarbleListing }) {
  const next = nextListing(listing);
  const reduce = useReducedMotionSafe();
  const ref = useRef<HTMLAnchorElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, SPRING_SCROLL);
  const cardY = useTransform(p, [0, 1], ["18%", "-18%"]);
  const cardRotate = useTransform(p, [0, 1], [10, -8]);
  const wordX = useTransform(p, [0, 0.5], ["8%", "0%"]);

  return (
    <section className="relative overflow-x-clip bg-white text-ink">
      <Link
        ref={ref}
        href={lotHref(next.id)}
        className="group block py-24 focus-visible:outline-2 focus-visible:outline-offset-[-10px] focus-visible:outline-gold sm:py-32"
        aria-label={`${PRODUCT.next} — ${next.name}`}
      >
        <div className="site-container grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="eyebrow text-plum">{PRODUCT.next}</p>
            <motion.p
              style={reduce ? undefined : { x: wordX }}
              className="mt-5 font-display text-[clamp(2.65rem,6vw,6.4rem)] font-light leading-[0.92] tracking-[-0.03em] text-ink transition-colors duration-700 group-hover:text-plum"
            >
              {next.name}
            </motion.p>
            <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 text-[13px] font-medium uppercase tracking-[0.2em] text-ink/70">
              <span className="whitespace-nowrap">{next.origin}</span>
              <span aria-hidden="true" className="text-ink/30">·</span>
              <span className="whitespace-nowrap font-sans tabular-nums">₹{inr(next.pricePerSqFt)} / sq.ft</span>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink text-cream transition-transform duration-700 ease-expo group-hover:translate-x-2 group-hover:rotate-45">
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
              </span>
            </p>
          </div>
          <div className="hidden lg:col-span-4 lg:block" style={{ perspective: 1200 }}>
            <motion.div
              style={reduce ? undefined : { y: cardY, rotateY: cardRotate }}
              className="relative mx-auto aspect-[4/5] w-full max-w-[20rem] overflow-hidden rounded-[18px] shadow-[0_50px_80px_-40px_rgba(14,13,12,0.6)] ring-1 ring-ink/10"
            >
              <Image
                src={next.swatch}
                alt=""
                fill
                sizes="320px"
                className="object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.08]"
              />
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.3),transparent_45%)]" />
            </motion.div>
          </div>
        </div>
      </Link>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   Sticky buy bar — appears once the hero's reserve buttons scroll away
   ───────────────────────────────────────────────────────────── */

export function StickyBuyBar({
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
  const [pastCta, setPastCta] = useState(false);
  const [footerIn, setFooterIn] = useState(false);

  // Measured on scroll, not with an IntersectionObserver: an observer gets no
  // callback when a long jump moves the CTA from below the viewport to above it.
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const cta = ctaRef.current;
      const footer = document.getElementById("footer");
      setPastCta(cta ? cta.getBoundingClientRect().bottom < 0 : false);
      setFooterIn(footer ? footer.getBoundingClientRect().top < window.innerHeight : false);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ctaRef]);

  const show = pastCta && !footerIn;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="buybar"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-40 pb-3 sm:pb-5"
          initial={{ y: "120%" }}
          animate={{ y: 0 }}
          exit={{ y: "120%" }}
          transition={{ duration: 0.7, ease: EASE_EXPO }}
        >
          <div className="site-container">
            <div className="pointer-events-auto mx-auto flex max-w-2xl items-center gap-3 rounded-full border border-cream/10 bg-ink/[0.88] p-2 pl-2 text-cream shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:gap-4">
              <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full ring-1 ring-cream/15">
                <Image src={listing.swatch} alt="" fill sizes="44px" className="object-cover" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[1.15rem] leading-tight text-cream">{listing.name}</p>
                <p className="truncate font-sans text-[12px] tabular-nums text-cream/55">
                  ₹{inr(listing.pricePerSqFt)} / sq.ft · {inr(listing.availableSqFt)} sq.ft in stock
                </p>
              </div>
              <button
                type="button"
                onClick={onReserve}
                className={`inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full px-5 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors duration-500 ${FOCUS_RING} ${
                  reserved ? "bg-white text-ink hover:bg-paper" : "bg-plum text-paper hover:bg-plum-deep"
                }`}
              >
                {reserved ? (
                  <>
                    <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
                    <span className="hidden sm:inline">Reserved</span>
                    <span className="sm:hidden">View</span>
                  </>
                ) : (
                  <>
                    Reserve<span className="hidden sm:inline"> this lot</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
