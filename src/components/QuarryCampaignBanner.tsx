"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import type { MarbleApplication } from "@/data/marbles";

interface QuarryCampaignBannerProps {
  onSelectApplication: (app: MarbleApplication) => void;
}

const editorialSlides: Array<{
  title: string;
  subtitle: string;
  image: string;
  application: MarbleApplication;
}> = [
  {
    title: "RAW QUARRY BLOCKS",
    subtitle: "Makrana & Kishangarh",
    image: "/images/editorial-raw-blocks.jpg",
    application: "Floor",
  },
  {
    title: "NERO MARQUINA",
    subtitle: "Feature Walls & Counters",
    image: "/images/editorial-nero.jpg",
    application: "Wall",
  },
  {
    title: "EMERALD ONYX",
    subtitle: "Statement Slabs",
    image: "/images/editorial-green-onyx.jpg",
    application: "Wall",
  },
  {
    title: "STATUARIO KITCHENS",
    subtitle: "Honed & Polished Islands",
    image: "/images/marble-kitchen.jpg",
    application: "Kitchen",
  },
  {
    title: "TRAVERTINE STAIRS",
    subtitle: "Anti-Skid Architectural Steps",
    image: "/images/banner-stairs.jpg",
    application: "Stairs",
  },
  {
    title: "BEIGE TRAVERTINE",
    subtitle: "Direct Yard Stock",
    image: "/images/marble-travertine.jpg",
    application: "Floor",
  },
];

export function QuarryCampaignBanner({
  onSelectApplication,
}: QuarryCampaignBannerProps) {
  const handleTileClick = (application: MarbleApplication) => {
    onSelectApplication(application);
    const el = document.getElementById("marbles");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="w-full overflow-hidden bg-black">
      {/* Top Full-Bleed Campaign Banner (SUOS "GO FURTHER TOGETHER" style) */}
      <div className="group relative h-[70vh] min-h-[500px] w-full overflow-hidden bg-neutral-900">
        <Image
          src="/images/quarry-banner.jpg"
          alt="Monumental white and grey marble quarry terrace"
          fill
          className="object-cover object-center transition-transform duration-[1400ms] ease-out group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12"
        >
          <h2 className="font-serif text-2xl font-normal uppercase tracking-normal text-white sm:text-3xl lg:text-[40px]">
            CRAFTED FROM THE QUARRY
          </h2>
          <p className="mt-2 max-w-lg text-xs uppercase tracking-[0.16em] text-neutral-200 sm:text-sm">
            STONE THAT ENDURES ACROSS KITCHENS, STAIRS &amp; FLOORS.
          </p>
          <div className="mt-4">
            <a
              href="#marbles"
              className="inline-block border-b border-white pb-0.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:opacity-75"
            >
              EXPLORE LOTS
            </a>
          </div>
        </motion.div>
      </div>

      {/* Zero-Gap Auto-Scrolling Horizontal Editorial Strip (SUOS style) */}
      <div className="w-full overflow-hidden bg-black">
        <div className="animate-editorial-strip">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0">
              {editorialSlides.map((slide) => (
                <button
                  key={`${dup}-${slide.title}`}
                  type="button"
                  onClick={() => handleTileClick(slide.application)}
                  className="editorial-tile group relative w-[72vw] shrink-0 cursor-pointer overflow-hidden bg-neutral-900 text-left sm:w-[44vw] lg:w-[32vw]"
                >
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-90 transition-opacity group-hover:opacity-100" />
                  <div className="absolute bottom-5 left-5 right-5">
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-300">
                      {slide.subtitle}
                    </p>
                    <span className="mt-1 inline-block border-b border-white/80 pb-0.5 text-sm font-semibold uppercase tracking-[0.16em] text-white">
                      {slide.title}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
