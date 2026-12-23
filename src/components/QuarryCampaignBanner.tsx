"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
  const stripRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;

    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerMs = 0.045;

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;

      if (!isHoveredRef.current && !isDraggingRef.current && el) {
        el.scrollLeft += dt * speedPxPerMs;
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0 && el.scrollLeft >= halfWidth) {
          el.scrollLeft -= halfWidth;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stripRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    setIsDragging(true);
    startXRef.current = e.pageX;
    scrollLeftRef.current = el.scrollLeft;
    dragDistanceRef.current = 0;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stripRef.current;
    if (!isDraggingRef.current || !el) return;
    e.preventDefault();
    const dx = e.pageX - startXRef.current;
    dragDistanceRef.current = Math.abs(dx);
    el.scrollLeft = scrollLeftRef.current - dx;
  };

  const stopDragging = () => {
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  const scrollByStep = (direction: -1 | 1) => {
    const el = stripRef.current;
    if (!el) return;
    const step = Math.round(el.clientWidth * 0.45);
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const handleTileClick = (application: MarbleApplication) => {
    if (dragDistanceRef.current > 6) return;
    onSelectApplication(application);
    const el = document.getElementById("marbles");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="w-full overflow-hidden bg-black">
      {/* Top Full-Bleed Campaign Banner */}
      <div className="group relative h-[70vh] min-h-[500px] w-full overflow-hidden bg-neutral-900">
        <Image
          src="/images/quarry-banner.jpg"
          alt="Monumental white and grey marble quarry terrace"
          fill
          sizes="100vw"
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

      {/* Zero-Gap Auto-Scrolling + Cursor-Draggable Horizontal Editorial Strip */}
      <div
        className="group/strip relative w-full bg-black"
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
          stopDragging();
        }}
      >
        <div
          ref={stripRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          className={`no-scrollbar flex w-full overflow-x-auto select-none ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0">
              {editorialSlides.map((slide) => (
                <button
                  key={`${dup}-${slide.title}`}
                  type="button"
                  draggable={false}
                  onClick={() => handleTileClick(slide.application)}
                  className="editorial-tile group relative w-[72vw] shrink-0 overflow-hidden bg-neutral-900 text-left sm:w-[44vw] lg:w-[32vw]"
                >
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    sizes="(max-width: 640px) 72vw, (max-width: 1024px) 44vw, 32vw"
                    draggable={false}
                    className="pointer-events-none object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-90 transition-opacity group-hover:opacity-100" />
                  <div className="pointer-events-none absolute bottom-5 left-5 right-5">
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

        {/* Left / Right Cursor Scroll Controls */}
        <button
          type="button"
          aria-label="Scroll left"
          onClick={() => scrollByStep(-1)}
          className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center bg-black/65 text-white opacity-0 backdrop-blur-xs transition-all duration-200 hover:bg-black group-hover/strip:opacity-100"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Scroll right"
          onClick={() => scrollByStep(1)}
          className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center bg-black/65 text-white opacity-0 backdrop-blur-xs transition-all duration-200 hover:bg-black group-hover/strip:opacity-100"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
