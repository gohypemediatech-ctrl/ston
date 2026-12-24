"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotionSafe } from "./useReducedMotionSafe";
import { SPRING_TILT } from "./ease";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Max tilt in degrees (default 12). */
  max?: number;
  /** Show the moving light glare (default true). */
  glare?: boolean;
  /** Scale on hover (default 1.02). */
  hoverScale?: number;
  /** Perspective in px (default 1100). */
  perspective?: number;
  onClick?: () => void;
}

/**
 * Mouse-driven 3D tilt with a polished-stone glare.
 * Children can pop out in depth with `style={{ transform: "translateZ(60px)" }}`
 * because the card keeps `transform-style: preserve-3d`.
 */
export function TiltCard({
  children,
  className,
  max = 12,
  glare = true,
  hoverScale = 1.02,
  perspective = 1100,
  onClick,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const hover = useMotionValue(0);

  const sx = useSpring(px, SPRING_TILT);
  const sy = useSpring(py, SPRING_TILT);
  const sh = useSpring(hover, SPRING_TILT);

  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const scale = useTransform(sh, [0, 1], [1, hoverScale]);
  const glareX = useTransform(sx, [0, 1], [0, 100]);
  const glareY = useTransform(sy, [0, 1], [0, 100]);
  const glareOpacity = useTransform(sh, [0, 1], [0, 1]);
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.35), rgba(255,255,255,0.08) 30%, transparent 60%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  };

  const reset = () => {
    px.set(0.5);
    py.set(0.5);
    hover.set(0);
  };

  return (
    <div style={{ perspective }} className="h-full">
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") hover.set(1);
        }}
        onPointerLeave={reset}
        onClick={onClick}
        style={
          reduce
            ? undefined
            : { rotateX, rotateY, scale, transformStyle: "preserve-3d" }
        }
        className={`relative h-full will-change-transform ${className ?? ""}`}
      >
        {children}
        {glare && !reduce && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 mix-blend-soft-light"
            style={{ background: glareBg, opacity: glareOpacity }}
          />
        )}
      </motion.div>
    </div>
  );
}
