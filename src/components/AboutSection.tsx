"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { animate, motion, useInView } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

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

const stoneHubs = [
  "Kishangarh",
  "Makrana",
  "Udaipur",
  "Hyderabad",
  "Silvassa",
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
      ease: EDITORIAL_EASE,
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
  const statsInView = useInView(statsRef, { once: true, amount: "some" });

  return (
    <section
      id="about"
      className="w-full bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Content & Animated Stat Cards */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.8, ease: EDITORIAL_EASE }}
            className="flex flex-col justify-between lg:col-span-6"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8C6B43]">
                ABOUT STON
              </p>
              <h2 className="mt-2 font-serif text-2xl font-normal leading-tight tracking-normal text-black sm:text-[28px] lg:text-[40px]">
                Built to Bring Transparency to India&apos;s Marble Trade.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-neutral-600">
                Buying marble for a home kitchen, staircase, or commercial floor
                often means navigating opaque middlemen, inflated per sq.ft quotes,
                and unverified stock claims.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                STON is a dedicated marble discovery and vendor-access platform.
                We maintain verified yard profiles across India&apos;s leading
                stone mandis—giving homeowners, architects, and contractors a
                single place to inspect varieties, check available quantities,
                and connect directly with the supplier.
              </p>

              {/* Stone Hubs Strip */}
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {stoneHubs.map((hub) => (
                  <span
                    key={hub}
                    className="inline-flex items-center gap-1 border border-neutral-200 bg-[#F6F5F0] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-800"
                  >
                    <MapPin className="h-3 w-3 text-[#8C6B43]" />
                    {hub}
                  </span>
                ))}
              </div>
            </div>

            {/* Elevated Animated Stats Grid */}
            <div
              ref={statsRef}
              className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4"
            >
              {highlights.map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.08,
                    ease: EDITORIAL_EASE,
                  }}
                  className="border border-neutral-200 bg-[#F6F5F0] p-4 transition-colors duration-300 hover:border-black hover:bg-white"
                >
                  <p className="font-serif text-3xl font-normal text-black">
                    <AnimatedStat
                      target={stat.target}
                      decimals={stat.decimals}
                      suffix={stat.suffix}
                      inView={statsInView}
                    />
                  </p>
                  <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-600">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="mt-7">
              <a
                href="#marbles"
                className="inline-flex items-center gap-2 bg-[#161513] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-neutral-800"
              >
                Explore Verified Lots
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.div>

          {/* Right: Editorial Showroom Frame with Reveal & Hover Zoom */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
            className="group relative min-h-[380px] overflow-hidden bg-[#161513] lg:col-span-6 lg:min-h-[520px]"
          >
            <Image
              src="/images/marble-travertine.jpg"
              alt="Natural marble slabs arranged in showroom yard"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4 border-t border-white/20 pt-4">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#D7BE98]">
                  VERIFIED YARD NETWORK
                </p>
                <p className="mt-1 font-serif text-xl font-normal text-white sm:text-2xl">
                  Direct Inspection · Wholesale Yard Pricing
                </p>
              </div>
              <span className="bg-white/95 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-black">
                GST CHECKED
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
