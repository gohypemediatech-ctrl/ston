"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { SPRING_SCROLL } from "./ease";
import { useReducedMotionSafe } from "./useReducedMotionSafe";

interface ParallaxProps {
  children: ReactNode;
  className?: string;
  /**
   * Depth factor. 0 = static. Positive moves slower than scroll (feels far),
   * negative moves faster (feels near). Typical range -0.4 … 0.4.
   */
  speed?: number;
  /** Optional rotation (deg) applied across the scroll range, for 3D drift. */
  rotate?: number;
  /** Optional rotateX/rotateY drift in degrees, for a 3D tilt-through. */
  rotateX?: number;
  rotateY?: number;
  /** Smooth the motion with a spring (default true). */
  smooth?: boolean;
}

/**
 * Moves children along Y relative to page scroll while the element crosses
 * the viewport. Stack several with different speeds for layered depth.
 */
export function Parallax({
  children,
  className,
  speed = 0.2,
  rotate = 0,
  rotateX = 0,
  rotateY = 0,
  smooth = true,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const progress = useSpring(scrollYProgress, SPRING_SCROLL);
  const p = smooth ? progress : scrollYProgress;

  const distance = speed * 400;
  const y = useTransform(p, [0, 1], [distance, -distance]);
  const r = useTransform(p, [0, 1], [-rotate, rotate]);
  const rx = useTransform(p, [0, 1], [rotateX, -rotateX]);
  const ry = useTransform(p, [0, 1], [-rotateY, rotateY]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={
        reduce
          ? undefined
          : {
              y,
              rotate: r,
              rotateX: rx,
              rotateY: ry,
              transformPerspective: rotateX || rotateY ? 1200 : undefined,
            }
      }
    >
      {children}
    </motion.div>
  );
}

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** How much the image travels inside its frame (0–0.3). */
  strength?: number;
  sizes?: string;
  priority?: boolean;
}

/**
 * An image that drifts inside a clipped frame as you scroll (classic depth
 * window). The frame itself stays put; the picture moves behind it.
 */
export function ParallaxImage({
  src,
  alt,
  className,
  imgClassName,
  strength = 0.16,
  sizes = "100vw",
  priority,
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${strength * 100}%`, `${strength * 100}%`]
  );
  const scale = 1 + strength * 2.2;

  return (
    <div ref={ref} className={`relative overflow-hidden ${className ?? ""}`}>
      <motion.div
        className="absolute inset-0"
        style={reduce ? undefined : { y, scale }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={`object-cover ${imgClassName ?? ""}`}
        />
      </motion.div>
    </div>
  );
}
