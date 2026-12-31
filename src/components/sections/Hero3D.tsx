"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

const journeyCards = [
  {
    brand: "STON",
    accent: "Finds",
    subtitle: "Discover special and limited lots.",
    description: "Explore interesting stone options across multiple vendors.",
    cta: "Explore Lots",
    href: "#collection",
    image: "/images/card-ston-finds.jpg",
  },
  {
    brand: "STON",
    accent: "Source",
    subtitle: "Find the marble you have in mind.",
    description: "Share your requirement. We’ll help find matching options.",
    cta: "Find My Marble",
    href: "#visualize",
    image: "/images/card-ston-source.jpg",
  },
  {
    brand: "STON",
    accent: "Price Check",
    subtitle: "Not sure about your marble price?",
    description: "Compare relevant options before you buy.",
    cta: "Check My Price",
    href: "#how",
    image: "/images/card-ston-price.jpg",
  },
];

const heroMarqueeItems = [
  "Don’t Buy Marble Until You Have Met Us.",
  "STON — CONFIDENT STONE DECISIONS",
];

export function Hero3D() {
  return (
    <>
      <section
        id="top"
        aria-label="STON — Confident Stone Decisions"
        className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-black pt-20 pb-5 text-[#1E2226] sm:pt-24 sm:pb-8 xl:pb-10"
      >
        {/* Full-bleed 100svh video: 9:16 portrait conversion on mobile/tablet, 16:9 original on laptop/desktop */}
        <div className="absolute inset-0 z-0 bg-black">
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/images/hero-marble.jpg"
            className="h-full w-full object-cover object-center lg:hidden"
          >
            <source src="/videos/customer-journey-mobile.mp4" type="video/mp4" />
          </video>

          <video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/images/hero-marble.jpg"
            className="hidden h-full w-full object-cover object-center lg:block"
          >
            <source src="/videos/customer-journey.mp4" type="video/mp4" />
          </video>

          {/* Soft top & bottom readability scrims */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/50 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/65 via-black/25 to-transparent lg:from-black/55 lg:via-black/20"
          />
        </div>

        {/* Always-Visible Headline + 3 Responsive Cards */}
        <div className="site-container relative z-10 mt-3 sm:mt-5 lg:mt-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.65,
              delay: 0.15,
              ease: EDITORIAL_EASE,
            }}
            className="mx-auto flex max-w-4xl items-center justify-center gap-3 text-center sm:gap-6"
          >
            <span
              aria-hidden="true"
              className="hidden h-px w-16 bg-white/45 sm:block md:w-24"
            />
            <p className="font-display text-base font-semibold leading-snug tracking-[-0.01em] text-white drop-shadow-sm sm:text-lg lg:text-xl xl:text-2xl">
              Three Ways STON Makes Your Stone Journey Easier.
            </p>
            <span
              aria-hidden="true"
              className="hidden h-px w-16 bg-white/45 sm:block md:w-24"
            />
          </motion.div>

          <div className="mx-auto mt-3 grid max-w-[920px] grid-cols-1 gap-2.5 sm:mt-4 sm:grid-cols-3 sm:gap-3 lg:gap-4 xl:max-w-[1040px] xl:gap-5 2xl:max-w-[1120px]">
            {journeyCards.map((card, idx) => (
              <motion.article
                key={card.accent}
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: [0, -6, 0] }}
                transition={{
                  opacity: {
                    duration: 0.65,
                    delay: 0.25 + idx * 0.1,
                    ease: EDITORIAL_EASE,
                  },
                  y: {
                    duration: 4.4,
                    delay: 0.9 + idx * 0.65,
                    repeat: Infinity,
                    ease: "easeInOut",
                  },
                }}
                whileHover={{ y: -9, transition: { duration: 0.25 } }}
                className="flex h-full w-full items-center gap-3 rounded-xl border border-white/25 bg-[#16181B]/55 px-3 py-2.5 text-white shadow-[0_14px_36px_rgba(0,0,0,0.32)] backdrop-blur-md transition-colors hover:border-white/40 hover:bg-[#16181B]/65 will-change-transform sm:min-w-0 sm:gap-2.5 sm:bg-[#16181B]/48 sm:px-3 sm:py-3 lg:gap-3.5 lg:px-3.5 lg:py-3.5 xl:gap-4 xl:px-5 xl:py-4.5"
              >
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white/30 bg-[#2D3136] shadow-xs sm:h-11 sm:w-11 lg:h-14 lg:w-14 xl:h-[70px] xl:w-[70px]">
                  <Image
                    src={card.image}
                    alt={`${card.brand} ${card.accent}`}
                    fill
                    sizes="(max-width: 640px) 48px, 80px"
                    className="object-cover"
                  />
                </div>

                <div className="flex min-w-0 flex-1 flex-row items-center justify-between gap-2.5 text-left sm:flex-col sm:items-stretch sm:justify-between sm:gap-0">
                  <div className="min-w-0">
                    <h3 className="font-display text-[17px] font-bold leading-tight tracking-tight text-white drop-shadow-xs sm:text-[16px] lg:text-[19px] xl:text-[23px]">
                      {card.brand}{" "}
                      <span className="text-[#E7B96B]">{card.accent}</span>
                    </h3>
                    <p className="mt-0.5 text-[11px] font-medium leading-snug text-white/85 sm:mt-1 sm:text-[11px] lg:text-[11.5px] xl:text-[13px]">
                      {card.subtitle}
                    </p>
                  </div>

                  <div className="shrink-0 sm:mt-2 sm:flex sm:justify-start lg:mt-2.5 xl:mt-3">
                    <a
                      href={card.href}
                      className="inline-flex items-center justify-center whitespace-nowrap rounded-sm border border-white/25 bg-[#2D3136]/90 px-3 py-1.5 text-[11px] font-medium leading-tight text-white transition-colors hover:bg-[#16181B] sm:px-3 sm:py-1.5 sm:text-[10.5px] lg:px-3.5 lg:py-1.5 lg:text-[11px] xl:px-4 xl:py-2 xl:text-xs"
                    >
                      {card.cta}
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Compact Single-Row Emerald Marble Auto-Scroll Marquee */}
      <div
        aria-label="Don't Buy Marble Until You Have Met Us — STON Confident Stone Decisions"
        className="relative w-full overflow-hidden border-y border-[#E7B96B]/25 bg-[#2D3136] py-3 text-white sm:py-3.5"
      >
        <Image
          src="/images/editorial-green-onyx.jpg"
          alt=""
          fill
          sizes="100vw"
          className="pointer-events-none object-cover opacity-20 grayscale"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#222529]/85 via-[#2D3136]/90 to-[#222529]/85"
        />

        <div className="hero-marquee-track relative z-10 items-center">
          {[0, 1, 2, 3].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              <span className="mx-5 whitespace-nowrap font-display text-base font-medium tracking-tight text-white sm:mx-7 sm:text-lg">
                {heroMarqueeItems[0]}
              </span>
              <span
                aria-hidden="true"
                className="inline-block h-[2px] w-6 shrink-0 bg-[#E7B96B]"
              />
              <span className="mx-5 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.24em] text-[#F5EFE6]/90 sm:mx-7 sm:text-xs">
                {heroMarqueeItems[1]}
              </span>
              <span
                aria-hidden="true"
                className="inline-block h-[2px] w-6 shrink-0 bg-[#E7B96B]"
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
