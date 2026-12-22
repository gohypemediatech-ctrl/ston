interface StonLogoProps {
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
  tone?: "dark" | "light";
}

export function StonLogo({
  size = "md",
  showSubtitle = true,
  tone = "dark",
}: StonLogoProps) {
  const isLight = tone === "light";

  const iconDimensions =
    size === "sm"
      ? "h-7 w-7"
      : size === "lg"
        ? "h-10 w-10"
        : "h-8 w-8";

  const wordmarkClass =
    size === "sm"
      ? "text-lg tracking-[0.2em]"
      : size === "lg"
        ? "text-2xl tracking-[0.24em]"
        : "text-xl tracking-[0.22em]";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Bespoke Architectural Marble Slab / Monolith Mark */}
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDimensions} shrink-0 transition-colors duration-300`}
        aria-hidden="true"
      >
        {/* Outer architectural stone block frame */}
        <rect
          x="1.5"
          y="1.5"
          width="37"
          height="37"
          fill={isLight ? "#FAF8F5" : "#161513"}
        />
        {/* Inner hairline border */}
        <rect
          x="4.5"
          y="4.5"
          width="31"
          height="31"
          stroke={isLight ? "#161513" : "#FAF8F5"}
          strokeOpacity="0.22"
          strokeWidth="0.75"
        />
        {/* Left & Right Bookmatched Marble Slab Planes forming a geometric S-monolith */}
        <path
          d="M11 13.5L20 9.5L29 13.5V16.5L20 12.8L14 15.3V18.2L26 22.8V27.2L20 30.5L11 26.5V23.3L20 27.1L26 24.4V21.5L14 16.9V13.5H11Z"
          fill={isLight ? "#161513" : "#FAF8F5"}
        />
        {/* Subtle diagonal marble vein accent */}
        <path
          d="M11 20.2L29 19.8"
          stroke="#8C6B43"
          strokeWidth="1.25"
          strokeLinecap="square"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-serif font-semibold transition-colors duration-300 ${
            isLight ? "text-white" : "text-black"
          } ${wordmarkClass}`}
        >
          STON
        </span>
        {showSubtitle && (
          <span
            className={`mt-1 text-[9px] font-medium uppercase tracking-[0.26em] transition-colors duration-300 ${
              isLight ? "text-neutral-300" : "text-neutral-500"
            }`}
          >
            Marble Exchange
          </span>
        )}
      </span>
    </span>
  );
}
