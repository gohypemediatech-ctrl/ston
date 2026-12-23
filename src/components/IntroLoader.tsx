"use client";

import { useEffect, useRef, useState } from "react";

const BRAND_LINES = ["STON", "MARBLE"];
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#/_<>";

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

  const cutout = [
    `M0 ${topInnerY.toFixed(1)}`,
    `L${leftStartX.toFixed(1)} ${topInnerY.toFixed(1)}`,
    `C${leftCtrlX.toFixed(1)} ${topInnerY.toFixed(1)} ${leftCtrlX.toFixed(1)} ${topOuterY.toFixed(1)} ${innerInsetX.toFixed(1)} ${topOuterY.toFixed(1)}`,
    `L${(width - innerInsetX).toFixed(1)} ${topOuterY.toFixed(1)}`,
    `C${rightCtrlX.toFixed(1)} ${topOuterY.toFixed(1)} ${rightCtrlX.toFixed(1)} ${topInnerY.toFixed(1)} ${rightEndX.toFixed(1)} ${topInnerY.toFixed(1)}`,
    `L${width} ${topInnerY.toFixed(1)}`,
    `L${width} ${bottomInnerY.toFixed(1)}`,
    `L${rightEndX.toFixed(1)} ${bottomInnerY.toFixed(1)}`,
    `C${rightCtrlX.toFixed(1)} ${bottomInnerY.toFixed(1)} ${rightCtrlX.toFixed(1)} ${bottomOuterY.toFixed(1)} ${(width - innerInsetX).toFixed(1)} ${bottomOuterY.toFixed(1)}`,
    `L${innerInsetX.toFixed(1)} ${bottomOuterY.toFixed(1)}`,
    `C${leftCtrlX.toFixed(1)} ${bottomOuterY.toFixed(1)} ${leftCtrlX.toFixed(1)} ${bottomInnerY.toFixed(1)} ${leftStartX.toFixed(1)} ${bottomInnerY.toFixed(1)}`,
    `L0 ${bottomInnerY.toFixed(1)}Z`,
  ].join(" ");

  return `path(evenodd, "M0 0H${width}V${height}H0Z ${cutout}")`;
}

export function IntroLoader() {
  const [phase, setPhase] = useState<"brand" | "open" | "done">("brand");
  const overlayRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const startTimeRef = useRef(0);

  // Phase 1: Scramble-type brand name + architectural mark reveal
  useEffect(() => {
    if (phase !== "brand") return;
    startTimeRef.current = performance.now();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    const scrambleStart = performance.now() + 280;
    const totalChars = BRAND_LINES.join("").length;

    const animateText = () => {
      const elapsed = (performance.now() - scrambleStart) / 700;

      BRAND_LINES.forEach((word, lineIdx) => {
        const el = lineRefs.current[lineIdx];
        if (!el) return;

        if (reducedMotion || elapsed >= 1) {
          el.textContent = word;
          return;
        }
        if (elapsed < 0) {
          el.textContent = "";
          return;
        }

        const offset = BRAND_LINES.slice(0, lineIdx).join("").length;
        let result = "";
        for (let i = 0; i < word.length; i++) {
          const threshold = (offset + i + 1) / totalChars;
          if (elapsed >= threshold) {
            result += word[i];
          } else if (elapsed >= threshold - 0.35) {
            result +=
              SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          } else {
            result += "\u00A0";
          }
        }
        el.textContent = result;
      });

      if (!reducedMotion && elapsed < 1) {
        rafId = window.requestAnimationFrame(animateText);
      }
    };

    rafId = window.requestAnimationFrame(animateText);

    const openTimer = window.setTimeout(() => {
      setPhase("open");
    }, 1450);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(openTimer);
    };
  }, [phase]);

  // Phase 2: Curved middle-out clip-path split reveal
  useEffect(() => {
    if (phase !== "open") return;
    const el = overlayRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(() => setPhase("done"), 250);
      return () => window.clearTimeout(t);
    }

    let rafId = 0;
    const openStart = performance.now();

    const step = () => {
      const progress = Math.min(1, (performance.now() - openStart) / 850);
      el.style.clipPath = buildMiddleOpenClipPath(
        progress,
        el.clientWidth,
        el.clientHeight
      );

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setPhase("done");
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-label="Loading STON Marble Exchange"
      className="pointer-events-none fixed inset-0 z-50 bg-[#EBEBEA]"
    >
      {/* Architectural Corner Linework + Center Split Rules */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 1440 800"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 360 H56 Q96 360 96 320 V140 Q96 100 136 100 H510 Q550 100 550 60 V0"
          stroke="#D6D3CC"
          strokeWidth="1"
        />
        <path
          d="M840 0 V120 Q840 160 880 160 H1250 Q1290 160 1290 200 V315 Q1290 355 1330 355 H1440"
          stroke="#D6D3CC"
          strokeWidth="1"
        />
        <path
          d="M0 620 H200 Q240 620 240 660 V710 L140 800"
          stroke="#D6D3CC"
          strokeWidth="1"
        />
        <path
          d="M990 800 V660 Q990 620 1030 620 H1340 Q1380 620 1440 670"
          stroke="#D6D3CC"
          strokeWidth="1"
        />
      </svg>

      {/* Left & Right Horizontal Accent Rules */}
      <span className="pointer-events-none absolute left-0 top-1/2 h-[1.5px] w-[10vw] -translate-y-1/2 bg-[#B09168] sm:w-[14vw]" />
      <span className="pointer-events-none absolute right-0 top-1/2 h-[1.5px] w-[10vw] -translate-y-1/2 bg-[#161513] sm:w-[14vw]" />

      {/* Centered Brand Mark + Scramble-Typed Name */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-150 ease-out ${
          phase === "open" ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="flex items-center gap-3.5 px-6">
          <svg
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="hero-intro-mark h-14 w-14 shrink-0 sm:h-16 sm:w-16"
            aria-hidden="true"
          >
            <rect x="1.5" y="1.5" width="37" height="37" fill="#161513" />
            <rect
              x="4.5"
              y="4.5"
              width="31"
              height="31"
              stroke="#FAF8F5"
              strokeOpacity="0.22"
              strokeWidth="0.75"
            />
            <path
              d="M11 13.5L20 9.5L29 13.5V16.5L20 12.8L14 15.3V18.2L26 22.8V27.2L20 30.5L11 26.5V23.3L20 27.1L26 24.4V21.5L14 16.9V13.5H11Z"
              fill="#FAF8F5"
            />
            <path
              d="M11 20.2L29 19.8"
              stroke="#8C6B43"
              strokeWidth="1.25"
              strokeLinecap="square"
            />
          </svg>

          <div
            aria-hidden="true"
            className="flex w-[7.2em] flex-col font-sans text-[19px] font-normal uppercase leading-[1.14] tracking-[0.14em] text-[#282623] sm:text-[22px]"
          >
            {BRAND_LINES.map((word, idx) => (
              <span
                key={word}
                ref={(el) => {
                  lineRefs.current[idx] = el;
                }}
                className="block whitespace-pre"
              >
                {"\u00A0"}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
