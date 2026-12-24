interface StonLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  /** light = cream letters (for dark backgrounds), dark = ink letters. */
  tone?: "dark" | "light";
  showSubtitle?: boolean;
  className?: string;
}

const HEIGHTS: Record<NonNullable<StonLogoProps["size"]>, string> = {
  sm: "h-5",
  md: "h-6",
  lg: "h-9",
  xl: "h-16",
};

/**
 * STON wordmark — geometric S·T·N with the brand's rose "O" ring
 * (an open arc, like a slab edge catching light).
 */
export function StonLogo({
  size = "md",
  tone = "dark",
  showSubtitle = false,
  className,
}: StonLogoProps) {
  const letter = tone === "light" ? "#F3EEE7" : "#0E0D0C";

  return (
    <span
      className={`inline-flex select-none flex-col items-center leading-none ${className ?? ""}`}
    >
      <svg
        viewBox="0 0 172 40"
        className={`${HEIGHTS[size]} w-auto transition-colors duration-500`}
        role="img"
        aria-label="STON"
      >
        {/* S */}
        <path
          d="M27 8.5c-2.4-2.6-5.9-4-9.7-4-5.6 0-9.6 3-9.6 7.6 0 4.2 3 6.1 9.4 7.6 6.6 1.6 10.2 3.7 10.2 8.6 0 5-4.4 8.2-10.6 8.2-4.8 0-8.8-1.8-11.7-5.1"
          fill="none"
          stroke={letter}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* T */}
        <path
          d="M44 6h26M57 6v30"
          fill="none"
          stroke={letter}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* O — rose ring, open at upper-right */}
        <path
          d="M115.5 10.2A15.5 15.5 0 1 1 103 5"
          fill="none"
          stroke="#D79CB1"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        {/* N */}
        <path
          d="M138 36V6l26 30V6"
          fill="none"
          stroke={letter}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showSubtitle && (
        <span
          className={`mt-2 text-[8px] font-medium uppercase tracking-[0.42em] ${
            tone === "light" ? "text-cream/60" : "text-ink/55"
          }`}
        >
          Smart Stone Decisions
        </span>
      )}
    </span>
  );
}
