"use client";

import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  tilt?: boolean;
  duration?: number;
  once?: boolean;
  as?: "div" | "li" | "span" | "p" | "article";
}

export function Reveal({
  children,
  className,
  as = "div",
}: RevealProps) {
  const Comp = as;
  return <Comp className={className}>{children}</Comp>;
}
