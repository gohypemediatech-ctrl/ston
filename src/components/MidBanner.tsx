"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";

export function MidBanner() {
  return (
    <section className="w-full bg-black text-white">
      {/* Black Ticker Strip (SUOS / FAVIOR style) */}
      <div className="border-y border-neutral-800 bg-black px-4 py-2.5 text-center text-[10px] font-medium uppercase tracking-[0.24em] text-neutral-300">
        KISHANGARH MARBLE MANDI &nbsp;·&nbsp; MAKRANA QUARRIES &nbsp;·&nbsp;
        UDAIPUR YARDS &nbsp;·&nbsp; ITALIAN IMPORTS &nbsp;·&nbsp; DIRECT
        WHOLESALE ACCESS
      </div>

      <div className="mx-auto grid max-w-7xl lg:grid-cols-12">
        <div className="relative min-h-[340px] lg:col-span-7 lg:min-h-[460px]">
          <Image
            src="/images/banner-stairs.jpg"
            alt="Architectural travertine and marble staircase"
            fill
            className="object-cover"
          />
        </div>

        <div className="flex flex-col justify-center px-6 py-12 sm:px-10 lg:col-span-5 lg:px-12 lg:py-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-400">
            DIRECT FROM YARD TO SITE
          </p>
          <h2 className="mt-3 font-serif text-3xl font-medium leading-tight text-white sm:text-4xl">
            Built for Kitchens, Staircases &amp; Grand Floors.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-neutral-300">
            Skip middlemen markups. Unlock verified yard owners directly, inspect
            live slab stock, and negotiate your required quantity at wholesale
            yard prices.
          </p>
          <div className="mt-7">
            <a
              href="#marbles"
              className="inline-flex items-center gap-2 bg-white px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-black transition hover:bg-neutral-200"
            >
              Browse All Lots
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
