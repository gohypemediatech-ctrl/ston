"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export function HeroBanner() {
  return (
    <section className="relative w-full">
      {/* Full-bleed, Full-Viewport-Height Hero Visual */}
      <div className="relative h-screen min-h-[620px] w-full overflow-hidden bg-black">
        <motion.div
          initial={{ scale: 1.08, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.5, delay: 1.15, ease: EDITORIAL_EASE }}
          className="absolute inset-0"
        >
          <Image
            src="/images/hero-marble.jpg"
            alt="Luxury marble kitchen island and polished marble flooring"
            fill
            priority
            className="object-cover object-center opacity-85"
          />
        </motion.div>

        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-black/80" />

        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-14 sm:px-6 lg:px-8 lg:pb-20">
          <div className="max-w-2xl">
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: "100%", clipPath: "inset(-12% -4% 100%)" }}
                animate={{ y: "0%", clipPath: "inset(-12% -4% 0%)" }}
                transition={{
                  duration: 1.2,
                  delay: 1.35,
                  ease: EDITORIAL_EASE,
                }}
                className="font-serif text-4xl font-medium leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl"
              >
                Natural Marble for Kitchens, Stairs &amp; Floors.
              </motion.h1>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.9,
                delay: 1.55,
                ease: EDITORIAL_EASE,
              }}
              className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-200 sm:text-base"
            >
              Browse verified Indian &amp; Italian marble lots with transparent
              per sq.ft rates and stock quantities. Unlock direct vendor details
              and buy directly from the yard.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.9,
                delay: 1.7,
                ease: EDITORIAL_EASE,
              }}
              className="mt-7 flex flex-wrap items-center gap-4"
            >
              <a
                href="#categories"
                className="inline-flex items-center gap-2 bg-white px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-black transition hover:bg-neutral-200"
              >
                Explore New Arrivals
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="#marbles"
                className="border-b border-white pb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:opacity-80"
              >
                View Marble Lots
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
