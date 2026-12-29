"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, RotateCcw } from "lucide-react";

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
  const [videoEnded, setVideoEnded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleReplay = () => {
    setVideoEnded(false);
    window.requestAnimationFrame(() => {
      const v = videoRef.current;
      if (v) {
        v.currentTime = 0;
        v.play().catch(() => { });
      }
    });
  };

  return (
    <>
      <section
        id="top"
        aria-label="STON — Confident Stone Decisions"
        className={`relative flex min-h-[100svh] w-full flex-col overflow-x-hidden bg-[#0D2B22] pt-20 pb-14 text-[#0D2B22] sm:pt-24 sm:pb-16 lg:pt-20 lg:pb-16 xl:pt-24 xl:pb-20 ${videoEnded ? "justify-between" : "justify-end"
          }`}
      >
        {/* Full-Bleed Background: Luxury Room Image (shown after video ends) */}
        <Image
          src="/images/hero-marble.jpg"
          alt="Luxury marble interior"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Soft Left-to-Right Alabaster Mist Fade (No Box, High-Contrast Text) */}
        {videoEnded && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F4F3F0]/95 via-[#F4F3F0]/75 via-40% to-transparent"
          />
        )}

        <AnimatePresence>
          {!videoEnded && (
            <motion.div
              key="hero-bg-video"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
              className="absolute inset-0 z-0 bg-black"
            >
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                preload="auto"
                poster="/images/hero-marble.jpg"
                onEnded={() => setVideoEnded(true)}
                className="h-full w-full object-cover object-center"
              >
                <source src="/videos/customer-journey.mp4" type="video/mp4" />
              </video>

              {/* Soft bottom readability scrim for the 3 cards */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 via-black/20 to-transparent"
              />

              <button
                type="button"
                onClick={() => setVideoEnded(true)}
                className="absolute bottom-4 right-4 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FAF8F5]/90 px-3.5 py-1.5 text-[11px] font-medium text-[#2D3136] shadow-md backdrop-blur-xs transition-colors hover:bg-white sm:bottom-6 sm:right-6 sm:px-4 sm:py-2 sm:text-xs lg:bottom-8 lg:right-8"
              >
                Skip Video
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* After Video Ends: Upper-Left Hero Copy, CTA & Replay Button */}
        {videoEnded && (
          <>
            {/* Upper-Left Hero Copy & CTA (Reference Architectural Mist Format) */}
            <div className="site-container relative z-10 mt-5 py-1 sm:mt-7 sm:py-2 lg:mt-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
                className="relative max-w-md sm:max-w-lg"
              >
                <h1 className="font-sans text-3xl font-normal leading-[1.05] tracking-[-0.02em] text-[#1E2226] sm:text-4xl lg:text-[42px] xl:text-[48px]">
                  Buying Marble?
                  <span className="mt-1 block text-[#788088]">
                    Not Sure You&rsquo;re Making
                  </span>
                  <span className="block text-[#1E2226]">
                    the Right Choice?
                  </span>
                </h1>

                <p className="mt-3.5 max-w-md text-xs font-normal leading-relaxed text-[#4A5056] sm:text-sm">
                  Explore available lots, find the marble you want, or check
                  whether your quoted price makes sense.
                </p>

                <div className="mt-5">
                  <a
                    href="#how"
                    className="inline-flex items-center gap-2.5 rounded-sm bg-[#2D3136] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#16181B] sm:px-6 sm:py-3"
                  >
                    How Can STON Help You?
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </motion.div>
            </div>

            {/* Bottom-Right Corner Replay Video Button */}
            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay customer journey video"
              className="absolute bottom-4 right-4 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1E2226]/20 bg-[#FAF8F5]/90 px-3.5 py-1.5 text-[11px] font-medium text-[#1E2226] shadow-sm backdrop-blur-xs transition-colors hover:bg-white sm:bottom-6 sm:right-6 lg:bottom-8 lg:right-8"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Replay Video
            </button>
          </>
        )}

        {/* Always-Visible Overlaid Headline + 3 Responsive Floating Cards */}
        <div className="site-container relative z-10 mt-4 sm:mt-5 lg:mt-4 xl:mt-6">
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
              className={`hidden h-px w-16 transition-colors duration-500 sm:block md:w-24 ${videoEnded ? "bg-[#1E2226]/35" : "bg-white/45"
                }`}
            />
            <p
              className={`font-display text-base font-semibold leading-snug tracking-[-0.01em] transition-colors duration-500 sm:text-lg lg:text-xl xl:text-2xl ${videoEnded ? "text-[#1E2226]" : "text-white drop-shadow-sm"
                }`}
            >
              Three Ways STON Makes Your Stone Journey Easier.
            </p>
            <span
              aria-hidden="true"
              className={`hidden h-px w-16 transition-colors duration-500 sm:block md:w-24 ${videoEnded ? "bg-[#1E2226]/35" : "bg-white/45"
                }`}
            />
          </motion.div>

          <div className="no-scrollbar mx-auto mt-3 flex max-w-[820px] snap-x snap-mandatory items-stretch gap-3 overflow-x-auto pb-2 sm:mt-4 sm:grid sm:grid-cols-3 sm:gap-3.5 sm:overflow-visible sm:pb-0 lg:gap-4 xl:max-w-[960px] xl:gap-5 2xl:max-w-[1060px]">
            {journeyCards.map((card, idx) => (
              <motion.article
                key={card.accent}
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: [0, -7, 0] }}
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
                whileHover={{ y: -10, transition: { duration: 0.25 } }}
                className="flex h-full w-[74vw] max-w-[265px] shrink-0 snap-center flex-col overflow-hidden rounded-2xl border border-white/80 bg-[#FAF8F5] text-[#0D2B22] shadow-md will-change-transform sm:w-auto sm:max-w-none sm:min-w-0"
              >
                <div className="relative h-28 w-full shrink-0 bg-[#E8E2D6] sm:h-24 lg:h-24 xl:h-30 2xl:h-34">
                  <Image
                    src={card.image}
                    alt={`${card.brand} ${card.accent}`}
                    fill
                    sizes="(max-width: 640px) 265px, 340px"
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between px-4 pb-4 pt-3 text-left sm:px-4 sm:pb-3.5 sm:pt-3 xl:px-5 xl:pb-4 xl:pt-3.5">
                  <div>
                    <h3 className="font-display text-[22px] font-bold leading-tight tracking-tight text-[#0D2B22] sm:text-[20px] lg:text-[23px] xl:text-[26px]">
                      {card.brand}{" "}
                      <span className="text-[#9E6F24]">{card.accent}</span>
                    </h3>
                    <p className="mt-1 text-xs font-semibold leading-snug text-[#0D2B22] sm:text-xs xl:text-[13px]">
                      {card.subtitle}
                    </p>
                    <p className="mt-1 text-[11px] font-normal leading-snug text-[#465952] sm:mt-0.5 xl:text-xs">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-3.5 flex justify-start sm:mt-3 xl:mt-3.5">
                    <a
                      href={card.href}
                      className="inline-flex items-center justify-center rounded-sm bg-[#2D3136] px-5 py-2 text-xs font-medium leading-tight text-white transition-colors hover:bg-[#16181B] sm:px-4 sm:py-1.5 xl:px-5 xl:py-2 xl:text-[13px]"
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
