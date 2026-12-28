"use client";

import type { ReactNode } from "react";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  max?: number;
  glare?: boolean;
  hoverScale?: number;
  perspective?: number;
  onClick?: () => void;
}

export function TiltCard({ children, className, onClick }: TiltCardProps) {
  return (
    <div onClick={onClick} className={`relative h-full ${className ?? ""}`}>
      {children}
    </div>
  );
}
