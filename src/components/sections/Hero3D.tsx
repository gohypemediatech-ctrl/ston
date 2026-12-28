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
        v.play().catch(() => {});
      }
    });
  };

  return (
    <>
      <section
        id="top"
        aria-label="STON — Confident Stone Decisions"
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-hidden bg-[#FAF8F5] pt-20 pb-6 text-[#0D2B22] sm:pt-24 sm:pb-8 lg:pt-20 lg:pb-6 xl:pt-24 xl:pb-8"
      >
        <Image
          src="/images/hero-marble.jpg"
          alt="Luxury marble interior"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Upper-Left Hero Card: Plays Customer Journey Video, then Animates Headline */}
        <div className="site-container relative z-10 py-1 sm:py-2">
          <div className="relative max-w-md overflow-hidden rounded-2xl border border-white/70 bg-[#FAF8F5]/90 shadow-md backdrop-blur-md sm:max-w-lg">
            <AnimatePresence mode="wait">
              {!videoEnded ? (
                <motion.div
                  key="journey-video"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                  className="relative aspect-video w-full bg-[#0D2B22]"
                >
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    preload="auto"
                    poster="/images/hero-marble.jpg"
                    onEnded={() => setVideoEnded(true)}
                    className="h-full w-full object-cover"
                  >
                    <source
                      src="/videos/customer-journey.mp4"
                      type="video/mp4"
                    />
                  </video>

                  <button
                    type="button"
                    onClick={() => setVideoEnded(true)}
                    className="absolute bottom-3 right-3 z-10 inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#0D2B22]/85 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-xs transition-colors hover:bg-[#0D2B22]"
                  >
                    Skip
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="hero-copy"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
                  className="relative p-4 sm:p-5 lg:p-5 xl:p-7"
                >
                  <button
                    type="button"
                    onClick={handleReplay}
                    aria-label="Replay customer journey video"
                    className="mb-2 inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-[#9E6F24] transition-opacity hover:opacity-75 sm:absolute sm:right-5 sm:top-5 sm:mb-0"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Replay
                  </button>

                  <motion.h1
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.65,
                      delay: 0.08,
                      ease: EDITORIAL_EASE,
                    }}
                    className="font-display text-2xl font-semibold leading-[1.06] tracking-[-0.02em] text-[#0D2B22] sm:pr-16 sm:text-3xl lg:text-[34px] xl:text-[42px]"
                  >
                    Buying Marble?
                    <span className="mt-0.5 block text-[#9E6F24] sm:mt-1">
                      Not Sure You&rsquo;re Making the Right Choice?
                    </span>
                  </motion.h1>

                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                      duration: 0.55,
                      delay: 0.2,
                      ease: EDITORIAL_EASE,
                    }}
                    style={{ transformOrigin: "left" }}
                    className="mt-2 h-[2px] w-10 bg-[#B5863C] sm:mt-2.5 sm:w-12"
                  />

                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.6,
                      delay: 0.26,
                      ease: EDITORIAL_EASE,
                    }}
                    className="mt-2 max-w-md text-xs font-normal leading-relaxed text-[#354942] sm:mt-2.5 sm:text-[13px] xl:text-sm"
                  >
                    Explore available lots, find the marble you want, or check
                    whether your quoted price makes sense.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.6,
                      delay: 0.36,
                      ease: EDITORIAL_EASE,
                    }}
                    className="mt-3.5 sm:mt-4 xl:mt-5"
                  >
                    <a
                      href="#how"
                      className="inline-flex items-center gap-2 rounded-full bg-[#0D2B22] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#143F32] sm:gap-2.5 sm:px-5 sm:py-2 xl:px-6 xl:py-2.5 xl:text-sm"
                    >
                      How Can STON Help You?
                      <ArrowRight
                        className="h-3.5 w-3.5 xl:h-4 xl:w-4"
                        aria-hidden="true"
                      />
                    </a>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Overlaid Headline + 3 Always-One-Row Responsive Floating Cards */}
        <div className="site-container relative z-10 mt-4 sm:mt-5 lg:mt-4 xl:mt-6">
          <div className="mx-auto flex max-w-4xl items-center justify-center gap-3 text-center sm:gap-6">
            <span
              aria-hidden="true"
              className="hidden h-px w-16 bg-[#E7B96B]/85 sm:block md:w-24"
            />
            <p className="font-display text-base font-semibold leading-snug tracking-[-0.01em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] sm:text-lg lg:text-xl xl:text-2xl">
              Three Ways STON Makes Your Stone Journey Easier.
            </p>
            <span
              aria-hidden="true"
              className="hidden h-px w-16 bg-[#E7B96B]/85 sm:block md:w-24"
            />
          </div>

          <div className="mx-auto mt-3 grid max-w-[820px] grid-cols-3 items-stretch gap-2 sm:mt-4 sm:gap-3.5 lg:gap-4 xl:max-w-[960px] xl:gap-5 2xl:max-w-[1060px]">
            {journeyCards.map((card, idx) => (
              <motion.article
                key={card.accent}
                animate={{ y: [0, -7, 0] }}
                transition={{
                  duration: 4.4,
                  delay: idx * 0.65,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                whileHover={{ y: -10, transition: { duration: 0.25 } }}
                className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-white/80 bg-[#FAF8F5] text-[#0D2B22] shadow-md will-change-transform sm:rounded-2xl"
              >
                <div className="relative h-16 w-full shrink-0 bg-[#E8E2D6] sm:h-24 lg:h-24 xl:h-30 2xl:h-34">
                  <Image
                    src={card.image}
                    alt={`${card.brand} ${card.accent}`}
                    fill
                    sizes="(max-width: 640px) 33vw, 340px"
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between px-2 pb-2.5 pt-2 text-left sm:px-4 sm:pb-3.5 sm:pt-3 xl:px-5 xl:pb-4 xl:pt-3.5">
                  <div>
                    <h3 className="font-display text-[12px] font-bold leading-tight tracking-tight text-[#0D2B22] sm:text-lg lg:text-[20px] xl:text-[24px]">
                      {card.brand}{" "}
                      <span className="text-[#9E6F24]">{card.accent}</span>
                    </h3>
                    <p className="mt-1 text-[9.5px] font-semibold leading-snug text-[#0D2B22] sm:text-xs xl:text-[13px]">
                      {card.subtitle}
                    </p>
                    <p className="mt-0.5 hidden text-[10px] font-normal leading-snug text-[#465952] sm:block sm:text-[11px] xl:text-xs">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-2.5 flex justify-start sm:mt-3 xl:mt-3.5">
                    <a
                      href={card.href}
                      className="inline-flex w-full items-center justify-center rounded-full bg-[#0D2B22] px-2 py-1.5 text-center text-[9.5px] font-medium leading-tight text-white transition-colors hover:bg-[#143F32] sm:w-auto sm:px-4 sm:py-1.5 sm:text-xs xl:px-5 xl:py-2 xl:text-[13px]"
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
        className="relative w-full overflow-hidden border-y border-[#E7B96B]/25 bg-[#0D2B22] py-3 text-white sm:py-3.5"
      >
        <Image
          src="/images/editorial-green-onyx.jpg"
          alt=""
          fill
          sizes="100vw"
          className="pointer-events-none object-cover opacity-25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#092019]/80 via-[#0D2B22]/85 to-[#092019]/80"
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
