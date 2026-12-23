"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

const faqs = [
  {
    question: "HOW DO I ORDER MARBLE FOR MY PROJECT?",
    answer:
      "Browse our curated Italian and Indian marble lots, check live per sq.ft rates and available stock, and request a direct lot reservation or showroom inspection.",
  },
  {
    question: "ARE ALL MARBLE SLABS QUALITY & THICKNESS CHECKED?",
    answer:
      "Yes. Every slab lot across our Kishangarh, Makrana, Udaipur, and Silvassa yards is inspected for uniform thickness, resin finish, and natural vein continuity.",
  },
  {
    question: "CAN I BUY SMALL QUANTITIES FOR A KITCHEN OR STAIRCASE?",
    answer:
      "Yes. Each lot displays its minimum order quantity (typically 200–400 sq.ft) along with ready stock so you can order the exact square footage your space needs.",
  },
  {
    question: "DO YOU PROVIDE CUSTOM CUTTING & BOOKMATCHING?",
    answer:
      "Yes. Our stone ateliers handle CNC sizing, bullnose stair treads, waterfall island mitering, and sequential bookmatched slab layouts.",
  },
  {
    question: "CAN I INSPECT MARBLE SLABS IN PERSON OR VIA VIDEO BEFORE BUYING?",
    answer:
      "Yes. You can schedule an in-person yard visit or request live high-resolution slab photos and walkthrough videos of the exact lot before dispatch.",
  },
  {
    question: "HOW IS TRANSPORT & LOADING HANDLED FOR OUTSTATION ORDERS?",
    answer:
      "We arrange insured pan-India truck transport and heavy-duty wooden A-frame crate packing directly from our stone yards to your site.",
  },
];

export function ClarificationSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showAllFaqs, setShowAllFaqs] = useState(false);
  const visibleFaqs = showAllFaqs ? faqs : faqs.slice(0, 4);

  return (
    <section
      id="clarification"
      className="sticky top-0 z-10 w-full overflow-x-clip border-y border-neutral-200 bg-[#F7F6F3] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24"
    >
      <div className="relative mx-auto max-w-4xl">
        <motion.h3
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.8, ease: EDITORIAL_EASE }}
          className="text-center font-serif text-3xl font-normal uppercase tracking-[0.06em] text-black sm:text-4xl"
        >
          NEED HELP?
        </motion.h3>

        <div className="relative mt-10 sm:mt-12">
          {/* Giant Subtle FAQs Watermark */}
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 1.0, delay: 0.1, ease: EDITORIAL_EASE }}
            className="pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 select-none text-[120px] font-black tracking-tight text-[#EAE7E0] sm:text-[180px] lg:text-[220px]"
          >
            FAQs
          </motion.span>

          <div className="relative z-10 divide-y divide-neutral-200 border-y border-neutral-200">
            {visibleFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <motion.div
                  key={faq.question}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.7,
                    delay: idx * 0.08,
                    ease: EDITORIAL_EASE,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left transition-opacity hover:opacity-80"
                  >
                    <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-black sm:text-xs">
                      {faq.question}
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-neutral-200 bg-white text-black">
                      {isOpen ? (
                        <Minus className="h-3.5 w-3.5" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 pr-10 text-xs leading-relaxed text-neutral-600 sm:text-[13px]">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.7, delay: 0.2, ease: EDITORIAL_EASE }}
          className="relative z-10 mt-8 flex justify-center"
        >
          <button
            type="button"
            onClick={() => setShowAllFaqs((prev) => !prev)}
            className="cursor-pointer rounded-full border border-neutral-400 bg-white px-6 py-2 text-xs font-medium text-black transition hover:border-black hover:bg-neutral-50"
          >
            {showAllFaqs ? "Show less" : "Show more"}
          </button>
        </motion.div>
      </div>
    </section>
  );
}
