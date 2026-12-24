"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { StonLogo } from "@/components/StonLogo";
import { EASE_EXPO } from "@/components/fx";
import { BRAND, MARQUEE_WORDS } from "@/data/site";

/** Brand phase length, then the curved middle-out reveal. Total ≈ 2.3s. */
const BRAND_MS = 1480;
const OPEN_MS = 820;

/** Stroke schedule per logo path, in DOM order: S, T, O (rose ring), N. */
const STROKES = [
  { delay: 60, duration: 760 },
  { delay: 200, duration: 620 },
  { delay: 640, duration: 760 },
  { delay: 340, duration: 680 },
];

function buildMiddleOpenClipPath(
  progress: number,
  width: number,
  height: number
): string {
  const eased =
    progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 3) / 2;

  const midY = height / 2;
  const openHeight = eased * (height + 200);
  const edgeRadius = Math.min(openHeight / 2, 70);
  const sideGap = Math.max(2, openHeight - 2 * edgeRadius);
  const innerInsetX = width * (0.13 - 0.095 * Math.min(1, 2.5 * eased));
  const curveSpreadX = Math.min(innerInsetX, Math.max(24, 1.6 * edgeRadius));

  const topOuterY = midY - openHeight / 2;
  const topInnerY = midY - sideGap / 2;
  const bottomOuterY = midY + openHeight / 2;
  const bottomInnerY = midY + sideGap / 2;

  const leftStartX = innerInsetX - curveSpreadX;
  const leftCtrlX = innerInsetX - curveSpreadX / 2;
  const rightEndX = width - innerInsetX + curveSpreadX;
  const rightCtrlX = width - innerInsetX + curveSpreadX / 2;

  const f = (n: number) => n.toFixed(1);
  const cutout = [
    `M0 ${f(topInnerY)}`,
    `L${f(leftStartX)} ${f(topInnerY)}`,
    `C${f(leftCtrlX)} ${f(topInnerY)} ${f(leftCtrlX)} ${f(topOuterY)} ${f(innerInsetX)} ${f(topOuterY)}`,
    `L${f(width - innerInsetX)} ${f(topOuterY)}`,
    `C${f(rightCtrlX)} ${f(topOuterY)} ${f(rightCtrlX)} ${f(topInnerY)} ${f(rightEndX)} ${f(topInnerY)}`,
    `L${width} ${f(topInnerY)}`,
    `L${width} ${f(bottomInnerY)}`,
    `L${f(rightEndX)} ${f(bottomInnerY)}`,
    `C${f(rightCtrlX)} ${f(bottomInnerY)} ${f(rightCtrlX)} ${f(bottomOuterY)} ${f(width - innerInsetX)} ${f(bottomOuterY)}`,
    `L${f(innerInsetX)} ${f(bottomOuterY)}`,
    `C${f(leftCtrlX)} ${f(bottomOuterY)} ${f(leftCtrlX)} ${f(bottomInnerY)} ${f(leftStartX)} ${f(bottomInnerY)}`,
    `L0 ${f(bottomInnerY)}Z`,
  ].join(" ");

  return `path(evenodd, "M0 0H${width}V${height}H0Z ${cutout}")`;
}

/**
 * The curtain plays once per page load. Coming back to the home page from a
 * product page (client-side navigation) skips it.
 */
let introPlayed = false;

/**
 * Delay (s) for entrance animations that wait for the intro curtain — the
 * full delay on first load, near-instant once the intro has played.
 */
export function useIntroDelay(full: number) {
  const [delay] = useState(() => (introPlayed ? 0.15 : full));
  return delay;
}

export function IntroLoader() {
  const [phase, setPhase] = useState<"brand" | "open" | "done">(() =>
    introPlayed ? "done" : "brand"
  );

  useEffect(() => {
    introPlayed = true;
  }, []);
  const reduceMotion = useReducedMotionSafe();
  const overlayRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const active = phase !== "done";

  // Hold smooth-scroll while the curtain is down; release the moment it lifts.
  useEffect(() => {
    if (!active) return;
    const lenis = window.__lenis;
    lenis?.stop();
    return () => lenis?.start();
  }, [active]);

  // Phase 1 — logo strokes draw in, counter + gold line run 0 → 100.
  useEffect(() => {
    if (phase !== "brand") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animations: Animation[] = [];

    const logo = logoRef.current;
    if (logo) {
      const paths = Array.from(logo.querySelectorAll<SVGPathElement>("svg path"));
      paths.forEach((path, i) => {
        const len = Math.ceil(path.getTotalLength()) + 1;
        // Base style = fully drawn; the animation (fill: both) holds it hidden
        // during its delay, so nothing flickers if it is cancelled.
        path.style.strokeDasharray = `${len} ${len}`;
        path.style.strokeDashoffset = "0";
        if (reduced || typeof path.animate !== "function") return;
        const { delay, duration } = STROKES[i] ?? STROKES[STROKES.length - 1];
        animations.push(
          path.animate(
            [{ strokeDashoffset: `${len}` }, { strokeDashoffset: "0" }],
            {
              delay,
              duration,
              easing: "cubic-bezier(0.65, 0, 0.35, 1)",
              fill: "both",
            }
          )
        );
      });
      logo.style.opacity = "1";
    }

    const start = performance.now();
    const total = reduced ? 380 : BRAND_MS - 140;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / total);
      const eased = 1 - Math.pow(1 - t, 3);
      if (countRef.current) {
        countRef.current.textContent = String(Math.round(eased * 100)).padStart(3, "0");
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${eased})`;
      if (t < 1) raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    const timer = window.setTimeout(
      () => setPhase("open"),
      reduced ? 520 : BRAND_MS
    );
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      animations.forEach((a) => a.cancel());
    };
  }, [phase]);

  // Phase 2 — curved middle-out clip-path reveal (fade when reduced motion).
  useEffect(() => {
    if (phase !== "open") return;
    const el = overlayRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.transition = "opacity 260ms ease";
      el.style.opacity = "0";
      const t = window.setTimeout(() => setPhase("done"), 280);
      return () => window.clearTimeout(t);
    }

    let raf = 0;
    const openStart = performance.now();
    const step = () => {
      const progress = Math.min(1, (performance.now() - openStart) / OPEN_MS);
      el.style.clipPath = buildMiddleOpenClipPath(
        progress,
        el.clientWidth,
        el.clientHeight
      );
      if (progress < 1) raf = window.requestAnimationFrame(step);
      else setPhase("done");
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [phase]);

  if (phase === "done") return null;

  const opening = phase === "open";
  const letters = Array.from(BRAND.tagline);

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-label="Loading STON"
      className={`fixed inset-0 z-[90] overflow-hidden bg-ink text-cream ${
        opening ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Depth: warm plum bloom + vignette + faint vein lines */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(91,31,58,0.32),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.55))]"
      />
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-[0.22]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        fill="none"
      >
        <path d="M-20 640 C 260 560, 420 700, 720 610 S 1180 470, 1460 560" stroke="#c2a271" strokeWidth="0.8" />
        <path d="M-20 700 C 300 640, 520 760, 820 680 S 1240 590, 1460 640" stroke="#c2a271" strokeWidth="0.5" />
        <path d="M-20 230 C 240 300, 520 160, 760 240 S 1200 330, 1460 250" stroke="#e3cfa9" strokeWidth="0.5" />
      </svg>

      {/* Edge furniture */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 transition-opacity duration-300 ${opening ? "opacity-0" : "opacity-100"}`}
      >
        <div className="absolute inset-x-5 top-6 flex items-center justify-between sm:inset-x-8 lg:inset-x-14 lg:top-8">
          <span className="eyebrow flex items-center gap-3 text-cream/45">
            {BRAND.heroEyebrow}
          </span>
          <span className="eyebrow hidden text-cream/45 sm:block">India</span>
        </div>
        <div className="absolute inset-x-5 bottom-6 flex items-center justify-between sm:inset-x-8 lg:inset-x-14 lg:bottom-8">
          <span className="eyebrow text-cream/45">{MARQUEE_WORDS[0]}</span>
          <span className="eyebrow text-cream/45">{MARQUEE_WORDS[1]}</span>
        </div>
      </div>

      {/* Centre — logo draws in, tagline, progress */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center px-6 transition-[opacity,transform,filter] duration-300 ease-out ${
          opening ? "scale-[1.04] opacity-0 blur-[2px]" : "scale-100 opacity-100"
        }`}
      >
        <div ref={logoRef} style={{ opacity: 0 }} className="drop-shadow-[0_0_24px_rgba(215,156,177,0.18)]">
          <StonLogo size="xl" tone="light" className="[&_svg]:h-12 sm:[&_svg]:h-16" />
        </div>

        <p
          aria-hidden="true"
          className="mt-7 flex flex-wrap justify-center text-[11px] font-medium uppercase tracking-[0.5em] text-cream/60 sm:mt-8 sm:tracking-[0.62em]"
        >
          {letters.map((ch, i) => (
            <motion.span
              key={`${ch}-${i}`}
              className="inline-block"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.6, delay: 0.42 + i * 0.022, ease: EASE_EXPO }}
            >
              {ch === " " ? "\u00A0" : ch}
            </motion.span>
          ))}
        </p>

        <div aria-hidden="true" className="mt-10 flex w-[min(15rem,60vw)] items-center gap-4">
          <span className="relative block h-px flex-1 overflow-hidden bg-white/10">
            <span
              ref={barRef}
              className="absolute inset-0 block origin-left bg-gradient-to-r from-gold/50 via-gold to-gold-soft"
              style={{ transform: "scaleX(0)" }}
            />
          </span>
          <span className="w-9 text-right font-sans text-[11px] font-medium tabular-nums tracking-[0.14em] text-gold-soft">
            <span ref={countRef}>000</span>
          </span>
        </div>
      </div>
    </div>
  );
}
