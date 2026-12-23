"use client";

const marqueeItems = [
  "CURATED MARBLE COLLECTIONS",
  "ITALIAN STATUARIO & CALACATTA",
  "PAN-INDIA DELIVERY & CUSTOM CUTTING",
  "KISHANGARH · MAKRANA · UDAIPUR · SILVASSA",
  "LIVE PER SQ.FT STOCK & RATES",
  "KITCHEN COUNTERTOPS & STAIRCASE SLABS",
];

export function CrossedMarquee() {
  return (
    <section
      aria-label="Marble Exchange Highlights"
      className="w-full overflow-hidden border-y border-neutral-800 bg-[#161513] py-3.5 text-[#FAF8F5]"
    >
      <div className="animate-marquee flex items-center text-[11px] font-medium uppercase tracking-[0.22em] sm:text-xs">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center">
            {marqueeItems.map((item) => (
              <span
                key={`${dup}-${item}`}
                className="mx-7 whitespace-nowrap"
              >
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
