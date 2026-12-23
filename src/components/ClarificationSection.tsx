"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { ArrowUpRight, Minus, Plus } from "lucide-react";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

const steps = [
  {
    number: "01",
    title: "BROWSE VERIFIED SLABS & STOCK",
    description:
      "Compare Italian and Indian marble across Kitchen, Stairs, and Flooring categories with live per sq.ft rates and yard quantities.",
    image: "/images/arrival-statuario-vanity.jpg",
    tag: "LIVE INVENTORY · KISHANGARH & MAKRANA",
  },
  {
    number: "02",
    title: "PAY A SMALL PLATFORM UNLOCK FEE",
    description:
      "Instead of heavy middleman commissions, pay a nominal ₹99–₹199 fee only on the marble lot you want to enquire about.",
    image: "/images/marble-kitchen.jpg",
    tag: "TRANSPARENT ACCESS · NO BROKERAGE",
  },
  {
    number: "03",
    title: "RECEIVE DIRECT VENDOR CONTACT",
    description:
      "Instantly unlock the verified yard owner's phone number, WhatsApp, email, and exact Kishangarh, Makrana, or city yard address.",
    image: "/images/marble-travertine.jpg",
    tag: "DIRECT OWNER PHONE & WHATSAPP",
  },
  {
    number: "04",
    title: "BUY ANY QUANTITY AT YARD RATES",
    description:
      "Contact the vendor directly, inspect slabs in person or via video, and purchase your exact sq.ft requirement with 0% brokerage.",
    image: "/images/arrival-makrana-albeta.jpg",
    tag: "0% COMMISSION · WHOLESALE YARD RATES",
  },
];

const faqs = [
  {
    question: "WHY DO WE CHARGE A SMALL UNLOCK FEE?",
    answer:
      "It keeps our vendor network spam-free and connects serious buyers directly with genuine wholesale marble yards without charging 10–15% broker commissions on your order.",
  },
  {
    question: "ARE ALL LISTED MARBLE VENDORS VERIFIED?",
    answer:
      "Yes. Every supplier on STON goes through GST verification, physical yard address checks, and stock validation before their marble lots are listed.",
  },
  {
    question: "CAN I BUY SMALL QUANTITIES FOR A KITCHEN OR STAIRCASE?",
    answer:
      "Yes. Each listing displays the vendor's minimum order quantity (typically 200–400 sq.ft) along with total stock so you can choose a yard that fits your project.",
  },
  {
    question: "DOES STON CHARGE ANY COMMISSION ON THE FINAL PURCHASE?",
    answer:
      "No. Once you unlock a vendor's contact details, you negotiate and pay the yard directly with 0% commission from STON.",
  },
  {
    question: "CAN I INSPECT MARBLE SLABS IN PERSON OR VIA VIDEO BEFORE BUYING?",
    answer:
      "Yes. After unlocking the yard's direct phone and WhatsApp, you can schedule an in-person yard visit or request live slab lot photos and videos.",
  },
  {
    question: "HOW IS TRANSPORT & LOADING HANDLED FOR OUTSTATION ORDERS?",
    answer:
      "Most verified yards in Kishangarh, Makrana, and Udaipur arrange pan-India truck transport and wooden crate packing directly at actual freight rates.",
  },
];

export function ClarificationSection() {
  const scrollyRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showAllFaqs, setShowAllFaqs] = useState(false);
  const currentStep = steps[activeStep];
  const visibleFaqs = showAllFaqs ? faqs : faqs.slice(0, 4);

  const { scrollYProgress } = useScroll({
    target: scrollyRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const nextIdx = Math.min(
      steps.length - 1,
      Math.max(0, Math.floor(latest * steps.length))
    );
    setActiveStep((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  return (
    <section id="clarification" className="w-full">
      {/* Warm Limestone Scrollytelling Showcase */}
      <div
        ref={scrollyRef}
        className="relative w-full border-t border-[#E2DAD0] bg-[#EFEAE1] text-[#161513] lg:min-h-[240vh]"
      >
        <div className="w-full px-4 py-16 sm:px-6 sm:py-20 lg:sticky lg:top-20 lg:flex lg:min-h-[calc(100vh-5rem)] lg:items-center lg:px-10 lg:py-12">
          <div className="grid w-full items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left: Top-to-Bottom Sliding Visual Frame */}
            <div className="relative min-h-[380px] overflow-hidden border border-[#D8D0C3] bg-[#E5DFD5] lg:col-span-5 lg:min-h-[560px]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={currentStep.image}
                  initial={{ y: "-100%" }}
                  animate={{ y: "0%" }}
                  exit={{ y: "35%", opacity: 0.35 }}
                  transition={{ duration: 1.35, ease: EDITORIAL_EASE }}
                  className="absolute inset-0 will-change-transform"
                >
                  <Image
                    src={currentStep.image}
                    alt={currentStep.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>

              <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

              <div className="absolute bottom-5 left-5 right-5 z-20 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#E5C99B]">
                    {currentStep.tag}
                  </p>
                  <p className="mt-1 font-serif text-xl font-normal text-white sm:text-2xl">
                    {currentStep.title}
                  </p>
                </div>
                <a
                  href="#marbles"
                  aria-label="Browse Marble Lots"
                  className="flex h-10 w-10 shrink-0 items-center justify-center bg-white text-[#161513] transition-transform duration-300 hover:scale-105"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Right: Scroll-Driven Left-to-Right Color-Fill Steps */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-serif text-2xl font-normal tracking-normal text-[#161513] sm:text-[28px] lg:text-[40px]">
                  How Direct Vendor Access Works
                </h2>
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8C6B43]">
                  SCROLL TO EXPLORE
                </span>
              </div>

              {/* Thin Scroll Progress Track */}
              <div className="mt-4 h-[1.5px] w-full overflow-hidden bg-[#D8D0C3]">
                <motion.div
                  style={{ scaleX: scrollYProgress, transformOrigin: "left" }}
                  className="h-full w-full bg-[#8C6B43]"
                />
              </div>

              <div className="mt-6 space-y-3">
                {steps.map((item, idx) => {
                  const isActive = activeStep === idx;
                  return (
                    <button
                      key={item.number}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className="relative w-full cursor-pointer overflow-hidden border border-[#DDD5C8] bg-[#FAF8F5] text-left transition-colors duration-300 hover:border-[#8C6B43]"
                    >
                      {/* Base Unfilled Alabaster Layer */}
                      <div className="grid gap-2 p-4 sm:grid-cols-12 sm:items-center sm:gap-4 sm:p-5">
                        <span className="font-serif text-2xl text-[#9E9589] sm:col-span-2 sm:text-3xl">
                          {item.number}
                        </span>
                        <div className="sm:col-span-10">
                          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4A443D]">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#70685E] sm:text-[13px]">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      {/* Sweeping Deep Warm Espresso-Obsidian Fill Layer */}
                      <motion.div
                        aria-hidden="true"
                        initial={false}
                        animate={{
                          clipPath: isActive
                            ? "inset(0 0% 0 0)"
                            : "inset(0 100% 0 0)",
                        }}
                        transition={{ duration: 1.25, ease: EDITORIAL_EASE }}
                        className="pointer-events-none absolute inset-0 grid gap-2 bg-[#1D1A17] p-4 sm:grid-cols-12 sm:items-center sm:gap-4 sm:p-5"
                      >
                        <span className="font-serif text-2xl text-[#D7BE98] sm:col-span-2 sm:text-3xl">
                          {item.number}
                        </span>
                        <div className="sm:col-span-10">
                          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#CFC8BE] sm:text-[13px]">
                            {item.description}
                          </p>
                        </div>
                      </motion.div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Centered NEED HELP? FAQs Section (Sticky base so AboutSection overlaps over it on scroll) */}
      <div className="sticky top-0 z-10 w-full overflow-x-clip border-b border-neutral-200 bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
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
              className="pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 select-none text-[120px] font-black tracking-tight text-neutral-100/90 sm:text-[180px] lg:text-[220px]"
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
      </div>
    </section>
  );
}
