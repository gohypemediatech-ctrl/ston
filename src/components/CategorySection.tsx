"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Heart, ShoppingBag } from "lucide-react";
import {
  MARBLE_CATEGORIES,
  type MarbleApplication,
} from "@/data/marbles";

interface CategorySectionProps {
  activeApplication: MarbleApplication | "All";
  onSelectApplication: (app: MarbleApplication) => void;
}

export function CategorySection({
  activeApplication,
  onSelectApplication,
}: CategorySectionProps) {
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [activeSlideByCard, setActiveSlideByCard] = useState<
    Record<string, number>
  >({});

  const toggleLike = (id: string) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const changeSlide = (id: string, delta: number, total: number) => {
    setActiveSlideByCard((prev) => {
      const current = prev[id] ?? 0;
      const next = (current + delta + total) % total;
      return { ...prev, [id]: next };
    });
  };

  const setSlide = (id: string, idx: number) => {
    setActiveSlideByCard((prev) => ({ ...prev, [id]: idx }));
  };

  const handleSelect = (application: MarbleApplication) => {
    onSelectApplication(application);
    const el = document.getElementById("marbles");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="categories"
      className="w-full overflow-hidden bg-white py-10 sm:py-14 lg:py-16"
    >
      <div className="w-full px-3 sm:px-5 lg:px-6">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="font-serif text-2xl font-normal uppercase tracking-normal text-black sm:text-[28px] lg:text-[40px]"
        >
          NEW ARRIVALS
        </motion.h2>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {MARBLE_CATEGORIES.map((cat, idx) => {
            const isSelected = activeApplication === cat.application;
            const isLiked = likedIds.includes(cat.id);
            const gallery = cat.images.length > 0 ? cat.images : [cat.image];
            const activeIndex = activeSlideByCard[cat.id] ?? 0;
            const currentImage = gallery[activeIndex] ?? cat.image;

            return (
              <motion.article
                key={cat.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.9,
                  delay: (idx % 4) * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                onClick={() => handleSelect(cat.application)}
                className={`group flex cursor-pointer flex-col text-left ${
                  isSelected ? "ring-1 ring-black ring-offset-4" : ""
                }`}
              >
                <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#F5F5F5] md:aspect-[3/4]">
                  <Image
                    src={currentImage}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover:scale-[1.03]"
                  />

                  {cat.badge && (
                    <span className="absolute left-2.5 top-2.5 bg-black px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-white">
                      {cat.badge}
                    </span>
                  )}

                  <button
                    type="button"
                    aria-label={
                      isLiked ? "Remove from wishlist" : "Save to wishlist"
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLike(cat.id);
                    }}
                    className="absolute right-2.5 top-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/80 text-neutral-700 backdrop-blur-xs transition-transform duration-200 hover:scale-110 hover:bg-white hover:text-black active:scale-95"
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        isLiked ? "fill-black text-black" : ""
                      }`}
                    />
                  </button>

                  {gallery.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous image"
                        onClick={(e) => {
                          e.stopPropagation();
                          changeSlide(cat.id, -1, gallery.length);
                        }}
                        className="absolute left-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)] transition-[opacity,transform] duration-200 hover:scale-110 md:flex md:opacity-0 md:group-hover:opacity-100"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next image"
                        onClick={(e) => {
                          e.stopPropagation();
                          changeSlide(cat.id, 1, gallery.length);
                        }}
                        className="absolute right-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)] transition-[opacity,transform] duration-200 hover:scale-110 md:flex md:opacity-0 md:group-hover:opacity-100"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}

                  {/* Quick View Pill on Hover (Desktop) */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-6 hidden justify-center opacity-0 transition-opacity duration-200 md:flex md:group-hover:pointer-events-auto md:group-hover:opacity-100">
                    <span className="bg-black/90 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                      QUICK VIEW
                    </span>
                  </div>

                  {/* Bottom Slide Indicator Bars */}
                  {gallery.length > 1 && (
                    <div className="absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5 px-4">
                      {gallery.map((_, slideIdx) => (
                        <button
                          key={`${cat.id}-bar-${slideIdx}`}
                          type="button"
                          aria-label={`Show image ${slideIdx + 1}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSlide(cat.id, slideIdx);
                          }}
                          className={`h-0.5 w-6 cursor-pointer transition-colors ${
                            slideIdx === activeIndex
                              ? "bg-white"
                              : "bg-white/45 hover:bg-white/75"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-xs font-normal uppercase tracking-normal text-black transition-opacity duration-150 group-hover:opacity-70 md:text-[14px]">
                      {cat.name}
                    </h3>
                    <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-neutral-700 transition-transform duration-200 group-hover:scale-110" />
                  </div>

                  <p className="mt-0.5 text-[11px] font-normal uppercase tracking-[0.04em] text-neutral-500">
                    {cat.tag}
                  </p>

                  <p className="mt-0.5 text-xs font-normal text-black md:text-[14px]">
                    {cat.priceRange}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
