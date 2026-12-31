"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

const CREDIBILITY_STATS = [
  { value: "420+", label: "Verified Offline Stockyards" },
  { value: "13", label: "Major Stone Hubs Across India" },
  { value: "₹50L–₹1Cr+", label: "Typical Home Stone Advisory" },
  { value: "100%", label: "Independent Price & Grade Audit" },
];

const TRUST_PILLARS = [
  {
    no: "01",
    title: "Physical Market Trust",
    body: "Curate with clarity online, then inspect and finalise your exact lot at trusted offline stockyards.",
  },
  {
    no: "02",
    title: "Independent Verification",
    body: "Every quote is benchmarked for origin, thickness, and true market rate before you pay.",
  },
  {
    no: "03",
    title: "Senior Consultancy",
    body: "Structured advisory for ₹50L–₹1Cr+ home stone budgets — from selection to yard sign-off.",
  },
];

export function openStoneConcierge(topic?: "find" | "verify" | "visit") {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ston:open-chat", { detail: { topic } }));
  }
}

export function BrandPositioningSection() {
  return (
    <section
      id="story"
      className="relative z-10 overflow-x-clip bg-white py-12 text-ink sm:py-16 lg:py-20"
    >
        <div className="site-container">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-7">
              <h2 className="font-sans text-3xl font-medium leading-[1.12] tracking-tight text-ink sm:text-4xl lg:text-[42px]">
                Confident stone decisions, before you commit.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="font-sans text-sm leading-relaxed text-ink/75 sm:text-base">
                Independent verification, transparent vendor pricing, and physical market guidance
                for high-value residential projects.
              </p>
            </div>
          </div>

          {/* Credibility Metrics */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-y border-[#E6DDD0] py-8 sm:mt-14 sm:grid-cols-4 sm:gap-6">
            {CREDIBILITY_STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-sans text-2xl font-semibold tracking-tight text-ink sm:text-3xl lg:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 font-sans text-xs font-medium text-ink/65 sm:text-sm">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* 3 Trust Pillars + Stockyard Imagery */}
          <div className="mt-12 grid grid-cols-1 gap-6 lg:mt-14 lg:grid-cols-12 lg:items-stretch">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-8">
              {TRUST_PILLARS.map((pillar) => (
                <div
                  key={pillar.no}
                  className="flex flex-col justify-between rounded-2xl border border-[#E6DDD0] bg-[#FAF8F5] p-5 sm:p-6"
                >
                  <div>
                    <span className="eyebrow text-[#9E6F24]">
                      {pillar.no}
                    </span>
                    <h3 className="mt-3 font-sans text-lg font-semibold text-ink sm:text-xl">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 font-sans text-xs leading-relaxed text-ink/75 sm:text-sm">
                      {pillar.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="relative min-h-[240px] overflow-hidden rounded-2xl border border-[#E6DDD0] lg:col-span-4">
              <Image
                src="/images/ston/about-owner-5.jpg"
                alt="A STON stone specialist guiding a client through verified marble slabs"
                fill
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#E7B96B]">
                  Physical Market Advisory
                </p>
                <p className="mt-1 font-sans text-lg font-medium leading-snug">
                  Inspect in person at verified stockyards across India.
                </p>
              </div>
            </div>
          </div>
      </div>
    </section>
  );
}

export function CoreAdvisorySection() {
  return (
    <section
      id="how"
      className="relative z-10 border-t border-ink/10 bg-[#FAF8F5] py-16 text-ink sm:py-20 lg:py-24"
    >
      <div className="site-container">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="font-sans text-3xl font-medium leading-tight tracking-tight text-ink sm:text-4xl lg:text-[42px]">
            Two ways we protect your purchase.
          </h2>
          <p className="max-w-md font-sans text-sm leading-relaxed text-ink/65">
            Find the exact stone you want or verify a vendor’s quote before buying.
          </p>
        </div>

        {/* Two Clean Editorial Service Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-2 lg:gap-8">
          {/* Service 1: Find My Stone */}
          <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_20px_50px_-34px_rgba(14,13,12,0.28)]">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-bone">
              <Image
                src="/images/service-find-stone.jpg"
                alt="Diverse natural marble slabs and stone samples arranged for selection"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <h3 className="font-sans text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
                  Find My Stone
                </h3>
                <p className="mt-2 font-sans text-sm leading-relaxed text-ink/70 sm:text-base">
                  Upload a stone photo or share your brief.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-5">
                <button
                  type="button"
                  onClick={() => openStoneConcierge("find")}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-plum"
                >
                  Upload Stone Photo
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href="#collection"
                  className="inline-flex items-center rounded-full border border-ink/15 px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-ink/80 transition-colors hover:border-ink hover:text-ink"
                >
                  Browse Gallery
                </a>
              </div>
            </div>
          </article>

          {/* Service 2: Price & Quality Verification */}
          <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_20px_50px_-34px_rgba(14,13,12,0.28)]">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-bone">
              <Image
                src="/images/service-price-verify.jpg"
                alt="Side-by-side comparison of three similar Italian marble slabs with different prices and grades"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <h3 className="font-sans text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
                  Price & Quality Verification
                </h3>
                <p className="mt-2 font-sans text-sm leading-relaxed text-ink/70 sm:text-base">
                  Verify your quoted price & slab quality.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-5">
                <button
                  type="button"
                  onClick={() => openStoneConcierge("verify")}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-plum"
                >
                  Verify My Quote
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href="#contact"
                  className="inline-flex items-center rounded-full border border-ink/15 px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-ink/80 transition-colors hover:border-ink hover:text-ink"
                >
                  Speak to a Specialist
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export function ConsultancySection() {
  return (
    <>
      <BrandPositioningSection />
      <CoreAdvisorySection />
    </>
  );
}


