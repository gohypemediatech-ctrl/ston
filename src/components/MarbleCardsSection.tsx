"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Lock, MapPin, Search, Unlock } from "lucide-react";
import {
  type MarbleApplication,
  type MarbleListing,
} from "@/data/marbles";

interface MarbleCardsSectionProps {
  listings: MarbleListing[];
  activeApplication: MarbleApplication | "All";
  onChangeApplication: (app: MarbleApplication | "All") => void;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  unlockedIds: string[];
  onSelectListing: (listing: MarbleListing) => void;
}

const FILTER_TABS: Array<MarbleApplication | "All"> = [
  "All",
  "Kitchen",
  "Stairs",
  "Floor",
  "Wall",
];

export function MarbleCardsSection({
  listings,
  activeApplication,
  onChangeApplication,
  searchQuery,
  onChangeSearch,
  unlockedIds,
  onSelectListing,
}: MarbleCardsSectionProps) {
  return (
    <section
      id="marbles"
      className="w-full bg-white py-14 sm:py-18 lg:py-20"
    >
      <div className="w-full px-3 sm:px-5 lg:px-6">
        <div className="flex flex-col justify-between gap-6 border-b border-neutral-200 pb-6 lg:flex-row lg:items-end">
          <h2 className="font-serif text-2xl font-normal tracking-normal text-black sm:text-[28px] lg:text-[40px]">
            Featured Marble Lots
          </h2>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onChangeSearch(e.target.value)}
                placeholder="Search marble or city..."
                className="w-full border border-neutral-300 bg-white py-2 pl-9 pr-3 text-xs text-black placeholder:text-neutral-400 focus:border-black focus:outline-none sm:w-56"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onChangeApplication(tab)}
                  className={`cursor-pointer border px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                    activeApplication === tab
                      ? "border-black bg-black text-white"
                      : "border-neutral-300 bg-white text-neutral-600 hover:border-black hover:text-black"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {listings.length === 0 ? (
          <div className="mt-10 border border-dashed border-neutral-300 bg-[#F6F5F0] p-12 text-center">
            <p className="font-serif text-2xl text-black">
              No marble lots match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                onChangeApplication("All");
                onChangeSearch("");
              }}
              className="mt-4 cursor-pointer border border-black bg-white px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-black hover:bg-black hover:text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((item, idx) => {
              const isUnlocked = unlockedIds.includes(item.id);
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.75,
                    delay: (idx % 3) * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group flex flex-col overflow-hidden border border-neutral-200 bg-white transition hover:border-black"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {isUnlocked && (
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 bg-emerald-700 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                        <Unlock className="h-3 w-3" />
                        Unlocked
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="font-serif text-2xl font-normal text-black">
                        {item.name}
                      </h3>
                    </div>

                    <div className="mt-4">
                      <div className="grid grid-cols-2 gap-3 border-y border-neutral-200 py-3">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                            Rate
                          </p>
                          <p className="mt-0.5 text-base font-semibold text-black">
                            ₹{item.pricePerSqFt}{" "}
                            <span className="text-xs font-normal text-neutral-500">
                              / sq.ft
                            </span>
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                            Stock
                          </p>
                          <p className="mt-0.5 text-base font-semibold text-black">
                            {item.availableSqFt.toLocaleString("en-IN")}{" "}
                            <span className="text-xs font-normal text-neutral-500">
                              sq.ft
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center text-xs text-neutral-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-black" />
                          {item.vendor.city}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectListing(item)}
                        className={`mt-4 flex w-full cursor-pointer items-center justify-center gap-2 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] transition ${
                          isUnlocked
                            ? "border border-emerald-700 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                            : "bg-black text-white hover:bg-neutral-800"
                        }`}
                      >
                        {isUnlocked ? (
                          <>
                            <Unlock className="h-3.5 w-3.5" />
                            View Vendor Details
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            Pay ₹{item.unlockFee} to Unlock Vendor
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
