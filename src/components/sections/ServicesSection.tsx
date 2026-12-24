"use client";

import { useRef, useSyncExternalStore } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { Check, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  EASE_EXPO,
  Parallax,
  Reveal,
  SPRING_SCROLL,
  SplitReveal,
  StonButton,
  TiltCard,
} from "@/components/fx";
import { SERVICES } from "@/data/site";

type CoreService = (typeof SERVICES.core)[number];
type Plan = (typeof SERVICES.plans)[number];
type CreditPack = (typeof SERVICES.credits)[number];

/* ── Local presentation data (visuals + toast copy, aligned to SERVICES order) ── */

const CORE_VISUALS = [
  { image: "/images/editorial-nero.jpg", kicker: "Trace" },
  { image: "/images/editorial-green-onyx.jpg", kicker: "Verify" },
  { image: "/images/quarry-banner.jpg", kicker: "Source" },
];

const CORE_ACTIONS = [
  {
    title: "Share your stone photo",
    description:
      "Send us a picture of a stone you love — STON will trace it across the market for you.",
  },
  {
    title: "Verification requested",
    description:
      "A STON expert will review the stone's quality and price, then send you a written note.",
  },
  {
    title: "Great — a STON expert will reach out within 48 hours",
    description:
      "We'll plan your market tour, price checks and sourcing for every area of your project.",
  },
];

const PLAN_ACTIONS = [
  {
    title: "Welcome to STON",
    description: "Your free plan is ready — hold 1 lot for 48 hrs.",
  },
  {
    title: "Plus selected",
    description: "Hold 6 lots for 48 hrs and see vendor details for every lot.",
  },
  {
    title: "Guided plan selected",
    description: "A STON specialist will reach out to schedule your guided tour.",
  },
];

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>\")";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";

/* ── Helpers ──────────────────────────────────────────────── */

const DESKTOP_QUERY = "(min-width: 1024px)";

function subscribeDesktop(cb: () => void) {
  const mq = window.matchMedia(DESKTOP_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** SSR-safe `lg` breakpoint check (false on the server / first paint). */
function useIsDesktop() {
  return useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false
  );
}

/** Pull the "Save at least 10× …" guarantee out of the body copy. */
function splitGuarantee(body: string): [string, string | null] {
  const i = body.indexOf("Save at least");
  if (i === -1) return [body, null];
  return [body.slice(0, i).trim(), body.slice(i).trim()];
}

function Eyebrow({ children }: { children: string }) {
  return (
    <span className="flex items-center gap-4">
      <span className="eyebrow text-gold-soft">{children}</span>
    </span>
  );
}

/* ── Section ──────────────────────────────────────────────── */

export function ServicesSection() {
  const reduce = useReducedMotionSafe();
  const headerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: headerRef,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, SPRING_SCROLL);
  const wordX = useTransform(smooth, [0, 1], ["30vw", "-26vw"]);

  return (
    <section
      id="services"
      aria-label="Services"
      className="relative overflow-hidden bg-onyx py-28 text-cream sm:py-36 lg:py-44"
    >
      {/* Ambient layers ------------------------------------------------ */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* editorial column guides */}
        <div className="mx-auto grid h-full w-full max-w-[1440px] grid-cols-4 px-5 sm:px-8 lg:px-14">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="border-l border-cream/[0.035] last:border-r" />
          ))}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[28vw] -top-[18vw] h-[80vw] w-[80vw] lg:-right-[16vw] lg:h-[62vw] lg:w-[62vw]"
      >
        <Parallax speed={0.3} className="h-full w-full">
          <div
            className="h-full w-full rounded-full"
            style={{
              background:
                "radial-gradient(circle at center, rgba(91,31,58,0.62) 0%, rgba(91,31,58,0.22) 34%, transparent 66%)",
            }}
          />
        </Parallax>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[52%] h-[60vw] w-[90vw] -translate-x-1/2 -translate-y-1/2"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(194,162,113,0.08) 0%, transparent 62%)",
        }}
      />

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-16 select-none whitespace-nowrap font-display text-[26vw] font-light leading-none text-outline-cream opacity-30 sm:top-20 lg:top-24 lg:text-[18vw]"
        style={reduce ? { x: "4vw" } : { x: wordX }}
      >
        Services
      </motion.div>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14">
        {/* Header ------------------------------------------------------- */}
        <div ref={headerRef} className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Reveal y={20}>
              <Eyebrow>{SERVICES.eyebrow}</Eyebrow>
            </Reveal>
            <SplitReveal
              as="h2"
              text={SERVICES.title}
              accentWords={[5]}
              className="mt-8 max-w-[13ch] font-display text-[clamp(2.35rem,4.3vw,4.3rem)] font-light leading-[0.95] tracking-[-0.02em] text-cream"
            />
          </div>
          <Reveal delay={0.25} className="lg:col-span-4 lg:pb-4">
            <p className="max-w-md text-base font-light leading-relaxed text-cream/60 sm:text-lg">
              From a free stone search to a fully guided project plan — begin
              wherever your project is today.
            </p>
            <p className="mt-6 flex items-center gap-3 text-[12px] uppercase tracking-[0.22em] text-cream/40">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
              Prices in INR
            </p>
          </Reveal>
        </div>

        {/* Core services — rising stone slabs ----------------------------- */}
        <div className="mt-20 grid gap-6 sm:mt-24 lg:mt-28 lg:grid-cols-3 lg:gap-7">
          {SERVICES.core.map((service, i) => (
            <CoreSlab key={service.name} service={service} index={i} />
          ))}
        </div>

        {/* Plans — fanned display stand ----------------------------------- */}
        <div className="mt-32 lg:mt-44">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Reveal y={20}>
                <Eyebrow>Plans</Eyebrow>
              </Reveal>
              <SplitReveal
                as="h3"
                text="Explore plans."
                accentWords={[1]}
                className="mt-6 font-display text-[clamp(2.05rem,3.3vw,3.25rem)] font-light leading-[0.95] tracking-[-0.02em] text-cream"
              />
            </div>
            <Reveal delay={0.2} className="lg:col-span-4 lg:col-start-9 lg:pb-3">
              <p className="max-w-md text-[15px] font-light leading-relaxed text-cream/60 sm:text-base">
                Hold lots while you decide, unlock vendor details and preview
                stone in your own room — pick the depth of help you need.
              </p>
            </Reveal>
          </div>
          <PlansFan />
        </div>

        {/* Render credit packs -------------------------------------------- */}
        <div className="mt-24 grid gap-10 border-t border-cream/10 pt-14 lg:mt-32 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pt-16">
          <Reveal y={24} className="lg:col-span-4">
            <span className="flex items-center gap-3 text-gold-soft">
              <Sparkles aria-hidden="true" className="h-4 w-4" strokeWidth={1.4} />
              <span className="eyebrow">Visualize it</span>
            </span>
            <h3 className="mt-5 font-display text-[clamp(1.9rem,2.7vw,2.5rem)] font-light leading-[1] tracking-[-0.01em] text-cream">
              Render credit <span className="text-vein">packs</span>
            </h3>
            <p className="mt-4 max-w-xs text-[15px] font-light leading-relaxed text-cream/55">
              {SERVICES.creditNote}
            </p>
          </Reveal>
          <div className="grid gap-5 pt-3 sm:grid-cols-3 lg:col-span-8 lg:gap-5">
            {SERVICES.credits.map((pack, i) => (
              <CreditChip key={pack.qty} pack={pack} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Core service slab ────────────────────────────────────── */

function CoreSlab({ service, index }: { service: CoreService; index: number }) {
  const reduce = useReducedMotionSafe();
  const visual = CORE_VISUALS[index] ?? CORE_VISUALS[0];
  const action = CORE_ACTIONS[index] ?? CORE_ACTIONS[0];
  const featured = Boolean(service.featured);
  const [lead, guarantee] = splitGuarantee(service.body);
  const ribbon = featured ? service.note : undefined;
  const footNote = featured ? undefined : service.note;
  const longPrice = service.price.length > 8;

  return (
    <motion.div
      className="h-full"
      initial={
        reduce
          ? { opacity: 0 }
          : { opacity: 0, y: 110, rotateX: 25, scale: 0.94 }
      }
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, amount: "some", margin: "0px 0px 18% 0px" }}
      transition={{ duration: 1.5, delay: index * 0.12, ease: EASE_EXPO }}
      style={{ transformPerspective: 1400, transformOrigin: "50% 100%" }}
    >
      <TiltCard max={7} hoverScale={1.015} className="rounded-[14px]">
        <article
          className={`preserve-3d relative flex h-full min-h-[560px] flex-col p-7 sm:min-h-[600px] sm:p-9 lg:min-h-[660px] ${
            featured
              ? "shadow-[0_50px_100px_-40px_rgba(91,31,58,0.95)]"
              : "shadow-[0_40px_80px_-40px_rgba(0,0,0,0.85)]"
          }`}
        >
          {/* Slab face */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 isolate overflow-hidden rounded-[14px] ${
              featured ? "bg-plum-deep" : "bg-ink"
            }`}
          >
            <Image
              src={visual.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 32vw, 100vw"
              className={`object-cover ${
                featured ? "opacity-60 mix-blend-luminosity" : "opacity-90"
              }`}
            />
            <div
              className="absolute inset-0"
              style={{
                background: featured
                  ? "linear-gradient(180deg, rgba(91,31,58,0.35) 0%, rgba(58,19,38,0.82) 40%, rgba(30,11,21,0.96) 66%, #160a10 100%)"
                  : "linear-gradient(180deg, rgba(14,13,12,0.2) 0%, rgba(14,13,12,0.72) 36%, rgba(14,13,12,0.94) 60%, #0e0d0c 100%)",
              }}
            />
            <div
              className="absolute inset-0 opacity-[0.16] mix-blend-overlay"
              style={{ backgroundImage: GRAIN }}
            />
            {/* polished highlight */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(118deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.02) 22%, transparent 40%)",
              }}
            />
          </div>

          {/* Hairline edge */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-[14px] border ${
              featured ? "border-gold/60" : "border-gold/20"
            }`}
          />
          {featured && !reduce && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-px rounded-[15px]"
              style={{
                boxShadow:
                  "0 0 0 1px rgba(227,207,169,0.55), 0 0 44px -6px rgba(194,162,113,0.55), inset 0 0 36px -10px rgba(227,207,169,0.35)",
              }}
              animate={{ opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
          <SlabEdges featured={featured} />

          {/* Ribbon */}
          {ribbon && (
            <span
              className="absolute right-7 top-0 z-10 bg-gradient-to-b from-gold-soft to-gold px-4 pb-6 pt-3.5 text-[11px] font-medium uppercase tracking-[0.24em] text-ink shadow-[0_14px_30px_-10px_rgba(0,0,0,0.7)] sm:right-9"
              style={{
                transform: "translateZ(24px)",
                clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)",
              }}
            >
              {ribbon}
            </span>
          )}

          {/* Top row */}
          <div
            className="relative flex items-center gap-3"
            style={{ transform: "translateZ(20px)" }}
          >
            <span className="font-display text-2xl leading-none text-gold">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="eyebrow text-cream/70">{visual.kicker}</span>
          </div>

          <div className="flex-1" />

          {/* Body */}
          <h3
            className="relative font-display text-[2.35rem] font-light leading-[1] tracking-[-0.01em] text-cream sm:text-[2.6rem]"
            style={{ transform: "translateZ(40px)" }}
          >
            {service.name}
          </h3>
          <p
            className="relative mt-4 text-[15px] font-light leading-relaxed text-cream/65"
            style={{ transform: "translateZ(26px)" }}
          >
            {lead}
          </p>
          {guarantee && (
            <p
              className="relative mt-5 flex items-start gap-3 rounded-xl border border-gold/40 bg-gold/[0.12] px-4 py-3 text-[14px] leading-snug text-gold-soft"
              style={{ transform: "translateZ(36px)" }}
            >
              <ShieldCheck
                aria-hidden="true"
                className="mt-px h-[18px] w-[18px] shrink-0 text-gold"
                strokeWidth={1.5}
              />
              <span className="font-display text-[1.2rem] leading-[1.15]">
                {guarantee}
              </span>
            </p>
          )}

          <div
            aria-hidden="true"
            className="relative mt-7 h-px w-full bg-gradient-to-r from-gold/50 via-white/15 to-transparent"
          />

          {/* Price */}
          <div
            className="relative mt-6 flex h-[3.5rem] items-end gap-3"
            style={{ transform: "translateZ(70px)" }}
          >
            <span
              className={`whitespace-nowrap font-display font-light leading-[0.85] tracking-[-0.02em] text-cream ${
                longPrice
                  ? "text-[clamp(2rem,2.45vw,2.35rem)]"
                  : "text-[3.5rem]"
              }`}
            >
              {service.price}
            </span>
            {service.strike && (
              <span className="mb-1 font-display text-[1.5rem] leading-none text-cream/40 line-through decoration-1">
                <span className="sr-only">Was </span>
                {service.strike}
              </span>
            )}
          </div>
          <p
            className="relative mt-2 min-h-[1.25rem] text-[13px] tracking-wide text-cream/50"
            style={{ transform: "translateZ(40px)" }}
          >
            {footNote}
          </p>

          {/* CTA */}
          <div className="relative mt-6" style={{ transform: "translateZ(50px)" }}>
            <StonButton
              variant={featured ? "cream" : "ghost-cream"}
              className={FOCUS}
              onClick={() =>
                toast.success(action.title, { description: action.description })
              }
            >
              {service.cta}
            </StonButton>
          </div>
        </article>
      </TiltCard>
    </motion.div>
  );
}

/** Thin slab thickness faces — revealed as the card tilts in 3D. */
function SlabEdges({ featured }: { featured: boolean }) {
  const side = featured
    ? "linear-gradient(90deg, #4a1930, #1c0912)"
    : "linear-gradient(90deg, #2f2b27, #0e0d0c)";
  const flat = featured
    ? "linear-gradient(180deg, #4a1930, #1c0912)"
    : "linear-gradient(180deg, #2f2b27, #0e0d0c)";
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[14px] right-0 top-[14px] w-[14px]"
        style={{ background: side, transformOrigin: "right center", transform: "rotateY(-90deg)" }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[14px] left-0 top-[14px] w-[14px]"
        style={{ background: side, transformOrigin: "left center", transform: "rotateY(90deg)" }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[14px] right-[14px] h-[14px]"
        style={{ background: flat, transformOrigin: "center bottom", transform: "rotateX(90deg)" }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[14px] right-[14px] top-0 h-[14px]"
        style={{ background: flat, transformOrigin: "center top", transform: "rotateX(-90deg)" }}
      />
    </>
  );
}

/* ── Plans fan ────────────────────────────────────────────── */

function PlansFan() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const isDesktop = useIsDesktop();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center 0.38"],
  });
  const spring = useSpring(scrollYProgress, SPRING_SCROLL);
  // Hold the fan a little longer, then settle into a straight row.
  const progress = useTransform(spring, [0, 0.35, 1], [0, 0.22, 1]);
  const ledgeScale = useTransform(spring, [0.2, 1], [0.35, 1]);
  const fan = isDesktop && !reduce;

  return (
    <div className="relative mt-14 lg:mt-20">
      <div
        ref={ref}
        className="relative grid gap-5 lg:grid-cols-3 lg:gap-8"
        style={fan ? { perspective: 1800, transformStyle: "preserve-3d" } : undefined}
      >
        {SERVICES.plans.map((plan, i) => (
          <PlanSlab key={plan.name} plan={plan} index={i} progress={progress} fan={fan} />
        ))}
      </div>
      {/* Display-stand ledge */}
      <div aria-hidden="true" className="pointer-events-none relative mt-10 hidden lg:block">
        <motion.div
          className="hairline-gold mx-auto w-[86%]"
          style={fan ? { scaleX: ledgeScale } : undefined}
        />
        <div
          className="mx-auto -mt-8 h-16 w-[80%]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(194,162,113,0.10) 0%, transparent 70%)",
          }}
        />
      </div>
    </div>
  );
}

function PlanSlab({
  plan,
  index,
  progress,
  fan,
}: {
  plan: Plan;
  index: number;
  progress: MotionValue<number>;
  fan: boolean;
}) {
  const reduce = useReducedMotionSafe();
  const pos = index - 1; // -1 left · 0 centre · 1 right
  const featured = Boolean(plan.featured);
  const action = PLAN_ACTIONS[index] ?? PLAN_ACTIONS[0];

  const rotateY = useTransform(progress, [0, 1], [pos * -14, 0]);
  const z = useTransform(progress, [0, 1], [pos === 0 ? 40 : -80, pos === 0 ? 24 : 0]);
  const x = useTransform(progress, [0, 1], [pos * -40, 0]);
  const y = useTransform(progress, [0, 1], [pos === 0 ? -16 : 40, 0]);

  return (
    <motion.div
      className="h-full"
      style={fan ? { rotateY, z, x, y, transformStyle: "preserve-3d" } : undefined}
    >
      <motion.div
        className="h-full"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.2, delay: index * 0.1, ease: EASE_EXPO }}
      >
        <div
          className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border p-7 transition-[transform,box-shadow,border-color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-3 sm:p-9 lg:p-10 ${
            featured
              ? "border-gold/50 shadow-[0_50px_100px_-45px_rgba(91,31,58,1)] hover:shadow-[0_70px_120px_-45px_rgba(91,31,58,1)]"
              : "border-cream/10 shadow-[0_40px_80px_-50px_rgba(0,0,0,0.9)] hover:border-gold/35 hover:shadow-[0_60px_110px_-50px_rgba(0,0,0,1)]"
          }`}
          style={{
            background: featured
              ? "linear-gradient(160deg, #6a2645 0%, #3a1326 52%, #1d0c15 100%)"
              : "linear-gradient(160deg, rgba(42,39,36,0.92) 0%, rgba(23,21,19,0.96) 55%, rgba(14,13,12,1) 100%)",
          }}
        >
          {/* decorative layers */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-overlay"
            style={{ backgroundImage: GRAIN }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-700 group-hover:opacity-100"
            style={{
              background:
                "linear-gradient(125deg, rgba(255,255,255,0.08) 0%, transparent 35%)",
            }}
          />

          <div className="relative flex items-start justify-between gap-4">
            <h4 className="font-display text-[2.1rem] font-light leading-none text-cream">
              {plan.name}
            </h4>
            <span
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] ${
                featured
                  ? "bg-gradient-to-r from-gold-soft to-gold text-ink"
                  : "border border-gold/40 bg-gold/[0.08] text-gold-soft"
              }`}
            >
              {plan.badge}
            </span>
          </div>

          <div className="relative mt-8 flex items-end gap-3">
            <span className="font-display text-[3.5rem] font-light leading-[0.85] tracking-[-0.02em] text-cream">
              {plan.price}
            </span>
            {plan.strike && (
              <span className="mb-1 font-display text-[1.5rem] leading-none text-cream/40 line-through decoration-1">
                <span className="sr-only">Was </span>
                {plan.strike}
              </span>
            )}
          </div>

          <div
            aria-hidden="true"
            className={`relative mt-8 h-px w-full ${
              featured
                ? "bg-gradient-to-r from-gold/70 via-gold/25 to-transparent"
                : "bg-gradient-to-r from-white/20 to-transparent"
            }`}
          />

          <ul className="relative mt-7 flex flex-col gap-4">
            {plan.features.map((f) => (
              <li key={f} className="flex items-start gap-3 text-[15px] font-light leading-snug text-cream/80">
                <span
                  aria-hidden="true"
                  className={`mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                    featured ? "border-gold/70 bg-gold/15" : "border-gold/40"
                  }`}
                >
                  <Check className="h-3 w-3 text-gold" strokeWidth={2.2} />
                </span>
                {f}
              </li>
            ))}
          </ul>

          <div className="relative mt-auto pt-10">
            <StonButton
              variant={featured ? "cream" : "ghost-cream"}
              className={FOCUS}
              onClick={() =>
                toast.success(action.title, { description: action.description })
              }
            >
              {plan.cta}
            </StonButton>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Credit chip ──────────────────────────────────────────── */

function CreditChip({ pack, index }: { pack: CreditPack; index: number }) {
  return (
    <Reveal delay={0.1 * index} y={30} className="h-full">
      <TiltCard max={9} hoverScale={1.03} className="rounded-2xl">
        <button
          type="button"
          onClick={() =>
            toast.success(`${pack.qty} render credits — ${pack.price}`, {
              description: SERVICES.creditNote,
            })
          }
          aria-label={`Add ${pack.qty} render credits for ${pack.price}${
            pack.badge ? ` (${pack.badge})` : ""
          }`}
          className={`preserve-3d group relative flex h-full min-h-[104px] w-full items-center justify-between gap-4 rounded-2xl border px-6 py-6 text-left transition-colors duration-500 ${FOCUS} ${
            pack.badge
              ? "border-gold/45 hover:border-gold/80"
              : "border-cream/10 hover:border-gold/40"
          }`}
          style={{
            background: pack.badge
              ? "linear-gradient(140deg, rgba(91,31,58,0.55), rgba(23,21,19,0.9))"
              : "linear-gradient(140deg, rgba(255,255,255,0.06), rgba(255,255,255,0.012))",
          }}
        >
          {pack.badge && (
            <span
              className="absolute -top-3 left-6 rounded-full bg-gradient-to-r from-gold-soft to-gold px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-ink shadow-[0_8px_20px_-8px_rgba(0,0,0,0.8)]"
              style={{ transform: "translateZ(40px)" }}
            >
              {pack.badge}
            </span>
          )}
          <span className="flex items-baseline gap-2.5" style={{ transform: "translateZ(34px)" }}>
            <span className="font-display text-[3.25rem] font-light leading-none tracking-[-0.02em] text-cream">
              {pack.qty}
            </span>
            <span className="eyebrow text-cream/50">credits</span>
          </span>
          <span
            className="flex flex-col items-end gap-1.5"
            style={{ transform: "translateZ(22px)" }}
          >
            <span className="text-lg font-medium tracking-wide text-gold-soft">
              {pack.price}
            </span>
            <span className="text-[11px] uppercase tracking-[0.22em] text-cream/45 transition-colors duration-500 group-hover:text-cream">
              Add pack
            </span>
          </span>
        </button>
      </TiltCard>
    </Reveal>
  );
}
