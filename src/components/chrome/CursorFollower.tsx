"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { EASE_EXPO } from "@/components/fx";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const INTERACTIVE =
  "a, button, [data-cursor], summary, label, [role='button'], [role='tab']";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(FINE_POINTER);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const getSnapshot = () => window.matchMedia(FINE_POINTER).matches;
const getServerSnapshot = () => false;

/**
 * Trailing ring + dot cursor for fine pointers. The native cursor stays
 * visible; this is a decorative layer (aria-hidden, pointer-events-none).
 */
export function CursorFollower() {
  const fine = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const reduce = useReducedMotionSafe();
  if (!fine || reduce) return null;
  return <Cursor />;
}

type Mode = "idle" | "hover" | "label";

function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 320, damping: 30, mass: 0.55 });
  const ry = useSpring(y, { stiffness: 320, damping: 30, mass: 0.55 });
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<Mode>("idle");
  const [label, setLabel] = useState("");
  const [pressed, setPressed] = useState(false);
  const seen = useRef(false);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      x.set(e.clientX);
      y.set(e.clientY);
      if (!seen.current) {
        seen.current = true;
        rx.jump(e.clientX);
        ry.jump(e.clientY);
      }
      setVisible(true);
    };
    const onOver = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const labelled = target?.closest("[data-cursor]");
      const text = labelled?.getAttribute("data-cursor")?.trim() ?? "";
      if (text) {
        setLabel(text);
        setMode("label");
      } else if (target?.closest(INTERACTIVE)) {
        setMode("hover");
      } else {
        setMode("idle");
      }
    };
    const onLeave = () => setVisible(false);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const root = document.documentElement;

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    root.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      root.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [x, y, rx, ry]);

  const ringScale =
    mode === "label" ? 0.3 : mode === "hover" ? (pressed ? 1.35 : 1.75) : pressed ? 0.75 : 1;
  const showLabel = visible && mode === "label";

  return (
    <>
      {/* Blended layer: ring (trailing) + dot (exact) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[80] mix-blend-difference"
      >
        <motion.div className="absolute left-0 top-0" style={{ x: rx, y: ry }}>
          <motion.div
            className="-ml-5 -mt-5 h-10 w-10 rounded-full border border-cream"
            initial={false}
            animate={{
              scale: ringScale,
              opacity: visible && mode !== "label" ? 1 : 0,
              backgroundColor:
                mode === "hover" ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0)",
            }}
            transition={{ type: "spring", stiffness: 260, damping: 22, mass: 0.6 }}
          />
        </motion.div>
        <motion.div className="absolute left-0 top-0" style={{ x, y }}>
          <motion.div
            className="-ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-white"
            initial={false}
            animate={{
              opacity: visible && mode !== "label" ? 1 : 0,
              scale: mode === "hover" ? 0.4 : 1,
            }}
            transition={{ duration: 0.25 }}
          />
        </motion.div>
      </div>

      {/* Label bubble (not blended, for legibility) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80]">
        <motion.div className="absolute left-0 top-0" style={{ x: rx, y: ry }}>
          <AnimatePresence>
            {showLabel && (
              <motion.div
                key="label"
                className="-ml-11 -mt-11 grid h-22 w-22 place-items-center rounded-full bg-white/95 text-ink shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6)] ring-1 ring-gold/40 backdrop-blur-sm"
                initial={{ scale: 0, opacity: 0, rotate: -30 }}
                animate={{ scale: pressed ? 0.88 : 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0, opacity: 0, transition: { duration: 0.25 } }}
                transition={{ duration: 0.55, ease: EASE_EXPO }}
              >
                <span className="text-[11px] font-medium uppercase tracking-[0.26em]">
                  {label}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </>
  );
}
