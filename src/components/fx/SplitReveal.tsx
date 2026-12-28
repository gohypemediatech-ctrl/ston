"use client";

type Tag = "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";

interface SplitRevealProps {
  text: string;
  as?: Tag;
  id?: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  accentWords?: number[];
  accentClassName?: string;
  once?: boolean;
  immediate?: boolean;
}

export function SplitReveal({
  text,
  as = "h2",
  id,
  className,
  wordClassName,
  accentWords = [],
  accentClassName = "text-vein",
}: SplitRevealProps) {
  const Comp = as;
  const words = text.split(" ");

  return (
    <Comp id={id} className={className}>
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          className={`inline-block ${wordClassName ?? ""} ${
            accentWords.includes(i) ? accentClassName : ""
          }`}
        >
          {w}
          {i < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </Comp>
  );
}
