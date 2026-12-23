"use client";

const marqueeItems = [
  "VERIFIED MARBLE YARDS",
  "ITALIAN STATUARIO & CALACATTA",
  "0% COMMISSION ON BULK ORDERS",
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
                className="inline-flex items-center whitespace-nowrap"
              >
                <span className="mx-6">{item}</span>
                <span aria-hidden="true" className="text-[10px] text-[#8C6B43]">
                  ✦
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
