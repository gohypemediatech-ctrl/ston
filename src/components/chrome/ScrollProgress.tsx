"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { EASE_EXPO, useReducedMotionSafe } from "@/components/fx";
import { BRAND } from "@/data/site";

const RING_R = 38;
const RING_LENGTH = 2 * Math.PI * RING_R;
const NBSP = "\u00A0";
const RING_TEXT = `${BRAND.name}${NBSP}${NBSP}·${NBSP}${NBSP}${BRAND.tagline}${NBSP}${NBSP}·${NBSP}${NBSP}`;

/**
 * What a part of the rail sits over: "light" draws it in ink, "dark" in
 * cream, "media" (a photo, video or the 3D canvas) in cream with a shadow.
 */
type Tone = "light" | "dark" | "media";

/**
 * A 2px gold reading line along the top, plus a side rail on the right edge
 * (lg and up). From top to bottom the rail has a badge (the brand line set
 * around a ring that turns as you scroll, with the STON "O" mark in the
 * middle), a percentage counter, a progress line and a "Scroll" cue.
 * Each part takes ink or cream from the section behind it. All decorative.
 */
export function ScrollProgress({ delay = 0 }: { delay?: number }) {
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.3,
    restDelta: 0.0005,
  });
  const progress = reduce ? scrollYProgress : smooth;
  const percent = useTransform(progress, (v) =>
    String(Math.min(100, Math.max(0, Math.round(v * 100)))).padStart(2, "0"),
  );
  // The ring turns one and a half times over the page, on top of a slow idle spin.
  const turn = useTransform(smooth, [0, 1], [0, 540]);

  const badgeRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const [badgeTone, counterTone, lineTone, cueTone] = useBackdropTones([
    badgeRef,
    counterRef,
    lineRef,
    cueRef,
  ]);

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-gold/60 via-gold to-gold-soft shadow-[0_0_12px_rgba(194,162,113,0.55)]"
        style={{ scaleX: progress }}
      />

      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-7 right-1.5 top-[7.5rem] z-40 hidden w-20 flex-col items-center lg:flex 2xl:right-3 2xl:w-24"
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1.2, delay, ease: EASE_EXPO }}
      >
        {/* Badge */}
        <div ref={badgeRef} className={`w-full shrink-0 ${toneClass(badgeTone)}`}>
          <div className="relative aspect-square w-full">
            {/* Faint glass behind the ring, only over photos */}
            <span
              className={`absolute inset-[3%] rounded-full bg-ink/30 backdrop-blur-[6px] transition-opacity duration-500 ${
                badgeTone === "media" ? "opacity-100" : "opacity-0"
              }`}
            />
            <motion.div className="absolute inset-0" style={reduce ? undefined : { rotate: turn }}>
              <svg
                viewBox="0 0 100 100"
                className="h-full w-full animate-ring-spin motion-reduce:animate-none"
              >
                <defs>
                  <path
                    id="ston-rail-ring"
                    d={`M50,50 m-${RING_R},0 a${RING_R},${RING_R} 0 1,1 ${RING_R * 2},0 a${RING_R},${RING_R} 0 1,1 -${RING_R * 2},0`}
                  />
                </defs>
                <text fill="currentColor" fontSize="10" fontWeight="600" className="font-sans uppercase">
                  <textPath href="#ston-rail-ring" textLength={RING_LENGTH - 1} lengthAdjust="spacing">
                    {RING_TEXT}
                  </textPath>
                </text>
              </svg>
            </motion.div>
            {/* The STON "O": an open ring with a point of light in the gap */}
            <svg viewBox="0 0 40 40" className="absolute inset-0 m-auto h-[34%] w-[34%]">
              <path
                d="M32.5 9.7A15.5 15.5 0 1 1 20 4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <circle cx="26.6" cy="6" r="1.9" className="fill-rose" />
            </svg>
          </div>
        </div>

        {/* Counter */}
        <span
          ref={counterRef}
          className={`mt-6 shrink-0 font-sans text-[13px] font-semibold tabular-nums tracking-[0.12em] 2xl:mt-8 ${toneClass(counterTone)}`}
        >
          <motion.span>{percent}</motion.span>
        </span>

        {/* Progress line */}
        <span
          ref={lineRef}
          className={`relative mt-5 block min-h-8 w-px flex-1 overflow-hidden ${toneClass(lineTone)}`}
        >
          <span className="absolute inset-0 block bg-current opacity-25" />
          <motion.span className="absolute inset-0 block origin-top bg-current" style={{ scaleY: progress }} />
        </span>

        {/* Scroll cue */}
        <div ref={cueRef} className={`flex shrink-0 flex-col items-center ${toneClass(cueTone)}`}>
          <span className="mt-6 rotate-180 text-[11px] font-semibold uppercase tracking-[0.34em] [writing-mode:vertical-rl]">
            Scroll
          </span>
          <svg
            viewBox="0 0 10 44"
            className="mt-4 h-11 w-2.5 animate-rail-arrow motion-reduce:animate-none"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 1v41M1.5 38.5 5 42l3.5-3.5" />
          </svg>
        </div>
      </motion.div>
    </>
  );
}

function toneClass(tone: Tone) {
  if (tone === "light") return "text-ink transition-colors duration-500";
  return `text-cream transition-colors duration-500 ${
    tone === "media"
      ? "drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]"
      : "drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)]"
  }`;
}

/**
 * For each element, what the page behind its centre is: going down the stack
 * at that point, the first visible photo/video/canvas ("media") or the first
 * background that is opaque once opacity is counted.
 * The rail is pointer-events: none, so hit-testing sees through it.
 */
function useBackdropTones(refs: RefObject<HTMLElement | null>[]): Tone[] {
  const [tones, setTones] = useState<Tone[]>(() => refs.map(() => "media"));
  const refsRef = useRef(refs);

  useEffect(() => {
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const cache = new Map<string, [number, number]>();

    // Any CSS colour (rgb, oklab, color-mix…) → [luminance, alpha 0–1],
    // by painting one pixel.
    const read = (color: string): [number, number] => {
      const hit = cache.get(color);
      if (hit) return hit;
      let out: [number, number] = [0, 0];
      if (probe) {
        probe.clearRect(0, 0, 1, 1);
        probe.fillStyle = color;
        probe.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
        out = [0.2126 * r + 0.7152 * g + 0.0722 * b, a / 255];
      }
      cache.set(color, out);
      return out;
    };

    // Opacity is not inherited in computed style, so multiply it up the tree.
    const shownOpacity = (el: Element) => {
      let o = 1;
      for (let n: Element | null = el; n && o > 0.05; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (cs.visibility === "hidden") return 0;
        o *= Number(cs.opacity);
      }
      return o;
    };

    const isMedia = (el: Element, cs: CSSStyleDeclaration) =>
      el instanceof HTMLImageElement ||
      el instanceof HTMLVideoElement ||
      el instanceof HTMLCanvasElement ||
      cs.backgroundImage.includes("url(");

    const sample = (el: HTMLElement | null): Tone | null => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      if (!r.width) return null;
      // Everything stacked at the point, topmost first — so a photo under a
      // transparent link overlay is still found.
      for (const node of document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)) {
        const cs = getComputedStyle(node);
        const media = isMedia(node, cs);
        const [lum, alpha] = media ? [0, 1] : read(cs.backgroundColor);
        if (alpha < 0.5) continue;
        if (shownOpacity(node) * alpha < 0.5) continue;
        if (media) return "media";
        return lum > 150 ? "light" : "dark";
      }
      return "light";
    };

    let raf = 0;
    const check = () => {
      raf = 0;
      const next = refsRef.current.map((ref) => sample(ref.current));
      setTones((prev) => {
        const merged = prev.map((t, i) => next[i] ?? t);
        return merged.every((t, i) => t === prev[i]) ? prev : merged;
      });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };

    schedule();
    // Late layout (fonts, images, the intro lifting) can move sections.
    const late = window.setTimeout(schedule, 1200);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(late);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return tones;
}
