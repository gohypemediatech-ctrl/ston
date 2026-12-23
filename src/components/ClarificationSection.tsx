"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Minus, Plus } from "lucide-react";

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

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
];

export function ClarificationSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const currentStep = steps[activeStep];

  return (
    <section
      id="clarification"
      className="w-full border-y border-neutral-200 bg-[#F6F5F0] py-16 sm:py-20 lg:py-24"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10">
        {/* Interactive Split Process Block (Rhode-style Color Fill + Top-to-Bottom Image Reveal) */}
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Top-to-Bottom Sliding Visual Frame */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
            className="relative min-h-[380px] overflow-hidden bg-[#161513] lg:col-span-5 lg:min-h-[540px]"
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={currentStep.image}
                initial={{ y: "-100%" }}
                animate={{ y: "0%" }}
                exit={{ y: "35%", opacity: 0.35 }}
                transition={{ duration: 1.55, ease: [0.22, 1, 0.36, 1] }}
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

            <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

            <div className="absolute bottom-5 left-5 right-5 z-20 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#D7BE98]">
                  STEP {currentStep.number} · {currentStep.tag}
                </p>
                <p className="mt-1 font-serif text-xl font-normal text-white sm:text-2xl">
                  {currentStep.title}
                </p>
              </div>
              <a
                href="#marbles"
                aria-label="Browse Marble Lots"
                className="flex h-10 w-10 shrink-0 items-center justify-center bg-white text-black transition-transform duration-300 hover:scale-105"
              >
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>

          {/* Right: Rhode-Style Left-to-Right Color-Fill Steps */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
            >
              <h2 className="font-serif text-2xl font-normal tracking-normal text-black sm:text-[28px] lg:text-[40px]">
                How Direct Vendor Access Works
              </h2>
            </motion.div>

            <div className="mt-7 space-y-3">
              {steps.map((item, idx) => {
                const isActive = activeStep === idx;
                return (
                  <motion.button
                    key={item.number}
                    type="button"
                    initial={{ opacity: 0, x: 18 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{
                      duration: 0.65,
                      delay: idx * 0.08,
                      ease: EDITORIAL_EASE,
                    }}
                    onClick={() => setActiveStep(idx)}
                    onMouseEnter={() => setActiveStep(idx)}
                    className="relative w-full cursor-pointer overflow-hidden border border-neutral-300/90 bg-white/75 text-left transition-colors duration-300 hover:border-black"
                  >
                    {/* Base Unfilled Layer */}
                    <div className="grid gap-2 p-4 sm:grid-cols-12 sm:items-center sm:gap-4 sm:p-5">
                      <span className="font-serif text-2xl text-neutral-400 sm:col-span-2 sm:text-3xl">
                        {item.number}
                      </span>
                      <div className="sm:col-span-10">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-neutral-500 sm:text-[13px]">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    {/* Sweeping Color-Fill Layer (Fills left-to-right on active/hover, empties on leave) */}
                    <motion.div
                      aria-hidden="true"
                      initial={false}
                      animate={{
                        clipPath: isActive
                          ? "inset(0 0% 0 0)"
                          : "inset(0 100% 0 0)",
                      }}
                      transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
                      className="pointer-events-none absolute inset-0 grid gap-2 bg-[#161513] p-4 sm:grid-cols-12 sm:items-center sm:gap-4 sm:p-5"
                    >
                      <span className="font-serif text-2xl text-[#D7BE98] sm:col-span-2 sm:text-3xl">
                        {item.number}
                      </span>
                      <div className="sm:col-span-10">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-neutral-300 sm:text-[13px]">
                          {item.description}
                        </p>
                      </div>
                    </motion.div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Animated FAQ Accordion */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
          className="mt-16 border-t border-neutral-300 pt-14 lg:mt-20"
        >
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8C6B43]">
                NEED CLARIFICATION?
              </p>
              <h3 className="mt-2 font-serif text-2xl font-normal text-black sm:text-3xl">
                Common Buyer Questions
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                Clear answers on how STON connects homeowners, architects, and
                builders directly with marble yards.
              </p>
            </div>

            <div className="space-y-3 lg:col-span-8">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.question}
                    className={`border transition-colors duration-300 ${
                      isOpen
                        ? "border-black bg-white"
                        : "border-neutral-200 bg-white/60 hover:border-neutral-400"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
                        {faq.question}
                      </span>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-neutral-300 text-black transition-colors">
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
                          <p className="px-5 pb-4 text-xs leading-relaxed text-neutral-600 sm:text-[13px]">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
