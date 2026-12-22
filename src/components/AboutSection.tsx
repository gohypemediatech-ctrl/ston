"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  animate,
  useInView,
} from "framer-motion";

interface StatItem {
  target: number;
  decimals?: number;
  suffix: string;
  label: string;
}

const highlights: StatItem[] = [
  { target: 85, suffix: "+", label: "Verified Marble Yards" },
  { target: 2.3, decimals: 1, suffix: "L+", label: "Sq.Ft Ready Stock" },
  { target: 0, suffix: "%", label: "Brokerage on Orders" },
  { target: 14, suffix: "+", label: "Major Stone Hubs" },
];

function AnimatedStat({
  target,
  decimals = 0,
  suffix,
  inView,
}: {
  target: number;
  decimals?: number;
  suffix: string;
  inView: boolean;
}) {
  const [display, setDisplay] = useState(
    decimals > 0 ? (0).toFixed(decimals) : "0"
  );

  useEffect(() => {
    if (!inView || target === 0) return;

    const controls = animate(0, target, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(latest) {
        setDisplay(
          decimals > 0 ? latest.toFixed(decimals) : Math.round(latest).toString()
        );
      },
    });

    return () => controls.stop();
  }, [inView, target, decimals]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export function AboutSection() {
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, amount: 0.4 });

  return (
    <section
      id="about"
      className="bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-500">
              ABOUT STON
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium leading-tight tracking-tight text-black sm:text-4xl">
              Built to Bring Transparency to India&apos;s Marble Trade.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-neutral-600">
              Buying marble for a home kitchen, staircase, or commercial floor
              often means navigating opaque middlemen, inflated per sq.ft quotes,
              and unverified stock claims.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              STON is a dedicated marble discovery and vendor-access platform.
              We maintain verified yard profiles across Kishangarh, Makrana,
              Udaipur, Hyderabad, and Silvassa—giving homeowners, architects, and
              contractors a single place to inspect varieties, check available
              quantities, and connect directly with the supplier.
            </p>

            <div
              ref={statsRef}
              className="mt-8 grid grid-cols-2 gap-6 border-t border-neutral-200 pt-8 sm:grid-cols-4"
            >
              {highlights.map((stat) => (
                <div key={stat.label}>
                  <p className="font-serif text-3xl font-medium text-black">
                    <AnimatedStat
                      target={stat.target}
                      decimals={stat.decimals}
                      suffix={stat.suffix}
                      inView={statsInView}
                    />
                  </p>
                  <p className="mt-1 text-[11px] uppercase tracking-wider text-neutral-500">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden border border-neutral-200 bg-neutral-100 lg:col-span-6">
            <Image
              src="/images/marble-travertine.jpg"
              alt="Natural marble slabs arranged in showroom yard"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
