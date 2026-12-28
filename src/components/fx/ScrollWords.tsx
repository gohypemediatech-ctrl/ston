"use client";

interface ScrollWordsProps {
  text: string;
  className?: string;
  accentWords?: number[];
  accentClassName?: string;
  dim?: number;
}

export function ScrollWords({
  text,
  className,
  accentWords = [],
  accentClassName = "text-gold",
}: ScrollWordsProps) {
  const words = text.split(" ");

  return (
    <p className={className}>
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          className={`mr-[0.25em] inline-block ${
            accentWords.includes(i) ? accentClassName : ""
          }`}
        >
          {w}
        </span>
      ))}
    </p>
  );
}
