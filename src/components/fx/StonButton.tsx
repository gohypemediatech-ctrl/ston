"use client";

import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Magnetic } from "./Magnetic";
import { useSiteLinks } from "@/components/chrome/useSiteLinks";

type Variant =
  | "cream" // solid cream on dark sections
  | "ink" // solid ink on light sections
  | "plum" // solid brand plum (primary CTA)
  | "ghost-cream" // outline on dark
  | "ghost-ink"; // outline on light

interface StonButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: Variant;
  className?: string;
  icon?: boolean;
  magnetic?: boolean;
  type?: "button" | "submit";
  size?: "md" | "lg";
}

const VARIANTS: Record<Variant, string> = {
  cream: "bg-white text-ink hover:bg-paper",
  ink: "bg-ink text-cream hover:bg-graphite",
  plum: "bg-plum text-paper hover:bg-plum-deep",
  "ghost-cream":
    "border border-cream/30 text-cream hover:border-cream hover:bg-white hover:text-ink",
  "ghost-ink":
    "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-cream",
};

/**
 * Pill button with a sweeping sheen and a rotating arrow. Use for every CTA.
 */
export function StonButton({
  children,
  href,
  onClick,
  variant = "plum",
  className,
  icon = true,
  magnetic = true,
  type = "button",
  size = "md",
}: StonButtonProps) {
  const { resolve, navigate } = useSiteLinks();
  const sizing =
    size === "lg" ? "h-14 px-8 text-[12px]" : "h-12 px-6 text-[11px]";
  const classes = `group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full font-medium uppercase tracking-[0.22em] transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${sizing} ${VARIANTS[variant]} ${className ?? ""}`;

  const inner = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-full"
      />
      <span className="relative">{children}</span>
      {icon && (
        <ArrowUpRight
          aria-hidden="true"
          className="relative h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45"
          strokeWidth={1.6}
        />
      )}
    </>
  );

  const el = href ? (
    <a
      href={resolve(href)}
      onClick={(e) => {
        onClick?.();
        navigate(e);
      }}
      className={classes}
    >
      {inner}
    </a>
  ) : (
    <button type={type} onClick={onClick} className={classes}>
      {inner}
    </button>
  );

  return magnetic ? <Magnetic strength={0.25}>{el}</Magnetic> : el;
}
