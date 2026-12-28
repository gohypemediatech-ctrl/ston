"use client";

import type { ReactNode } from "react";
import Image from "next/image";

interface ParallaxProps {
  children: ReactNode;
  className?: string;
  speed?: number;
  rotate?: number;
  rotateX?: number;
  rotateY?: number;
  smooth?: boolean;
}

export function Parallax({ children, className }: ParallaxProps) {
  return <div className={className}>{children}</div>;
}

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  strength?: number;
  sizes?: string;
  priority?: boolean;
}

export function ParallaxImage({
  src,
  alt,
  className,
  imgClassName,
  sizes = "100vw",
  priority,
}: ParallaxImageProps) {
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${imgClassName ?? ""}`}
      />
    </div>
  );
}
