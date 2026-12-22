"use client";

import { useState } from "react";
import Image from "next/image";
import { Minus, Plus } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "BROWSE VERIFIED SLABS & STOCK",
    description:
      "Compare Italian and Indian marble across Kitchen, Stairs, and Flooring categories with live per sq.ft rates and yard quantities.",
  },
  {
    number: "02",
    title: "PAY A SMALL PLATFORM UNLOCK FEE",
    description:
      "Instead of heavy middleman commissions, pay a nominal ₹99–₹199 fee only on the marble lot you want to enquire about.",
  },
  {
    number: "03",
    title: "RECEIVE DIRECT VENDOR CONTACT",
    description:
      "Instantly unlock the verified yard owner's phone number, WhatsApp, email, and exact Kishangarh, Makrana, or city yard address.",
  },
  {
    number: "04",
    title: "BUY ANY QUANTITY AT YARD RATES",
    description:
      "Contact the vendor directly, inspect slabs in person or via video, and purchase your exact sq.ft requirement with 0% brokerage.",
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
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section
      id="clarification"
      className="border-y border-neutral-200 bg-[#F6F5F0] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* SUOS-style Split Process Block (Image Left + 01-04 Right) */}
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="relative aspect-[4/4.2] overflow-hidden border border-neutral-200 bg-neutral-100 lg:col-span-5">
            <Image
              src="/images/marble-kitchen.jpg"
              alt="Precision-cut white marble slab for kitchen and architectural interiors"
              fill
              className="object-cover"
            />
          </div>

          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-500">
              PLATFORM CLARIFICATION
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-black sm:text-4xl">
              How Direct Vendor Access Works
            </h2>

            <div className="mt-8 divide-y divide-neutral-300 border-y border-neutral-300">
              {steps.map((item) => (
                <div
                  key={item.number}
                  className="grid gap-2 py-5 sm:grid-cols-12 sm:items-start sm:gap-4"
                >
                  <span className="font-serif text-2xl font-medium text-black sm:col-span-2">
                    {item.number}
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FAVIOR-style Clean Accordion Clarification FAQ */}
        <div className="mt-16 border-t border-neutral-300 pt-14 lg:mt-20">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-500">
                NEED CLARIFICATION?
              </p>
              <h3 className="mt-2 font-serif text-3xl font-medium text-black">
                Common Buyer Questions
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                Clear answers on how STON connects homeowners, architects, and
                builders directly with marble yards.
              </p>
            </div>

            <div className="divide-y divide-neutral-300 border-y border-neutral-300 lg:col-span-8">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left"
                    >
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
                        {faq.question}
                      </span>
                      {isOpen ? (
                        <Minus className="h-4 w-4 shrink-0 text-black" />
                      ) : (
                        <Plus className="h-4 w-4 shrink-0 text-black" />
                      )}
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-xs leading-relaxed text-neutral-600">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
