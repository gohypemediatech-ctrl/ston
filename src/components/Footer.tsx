"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  Facebook,
  Instagram,
  Youtube,
} from "lucide-react";
import { toast } from "sonner";
import { StonLogo } from "@/components/StonLogo";

export function Footer() {
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    if (!agreed) {
      toast.info("Please accept yard stock email updates first.");
      return;
    }
    toast.success("Subscribed to STON yard updates!");
    setEmail("");
    setAgreed(false);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative z-20 w-full border-t border-neutral-200 bg-[#F7F6F3] text-black">
      <div className="w-full px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        {/* Top Newsletter Bar (Favior Style) */}
        <div className="flex flex-col justify-between gap-6 border-b border-neutral-200 pb-12 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-10">
            <div className="border-l border-neutral-400 pl-4">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-black sm:text-base">
                JOIN OUR NEWSLETTER
              </p>
            </div>
            <div className="border-l border-neutral-300 pl-4">
              <p className="max-w-sm text-sm leading-relaxed text-neutral-600">
                Get STON marble yard drops, live stock updates and wholesale
                rates in your inbox.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubscribe} className="w-full max-w-xl">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="h-12 w-full rounded-full border border-neutral-300 bg-white px-6 text-sm text-black placeholder:text-neutral-400 focus:border-black focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-black px-7 text-sm font-medium text-white transition hover:bg-neutral-800"
              >
                Subscribe
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-xs text-neutral-600 sm:text-[13px]">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="h-4 w-4 rounded-xs border-neutral-400 accent-black"
              />
              <span>I agree to receive yard stock emails from STON.</span>
            </label>
          </form>
        </div>

        {/* Middle Editorial Columns with Hairline Dividers */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-0 lg:py-16">
          {/* Brand Column */}
          <div className="lg:col-span-3 lg:pr-8">
            <StonLogo size="lg" showSubtitle={false} />
            <p className="mt-5 max-w-[260px] text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
              Architectural marble exchange, thoughtfully built for STON.
            </p>
          </div>

          {/* Follow Us */}
          <div className="lg:col-span-2 lg:border-l lg:border-neutral-200 lg:px-8">
            <h3 className="text-base font-semibold tracking-wide text-black sm:text-lg">
              Follow us
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-neutral-700 sm:text-[15px]">
              <li>
                <a
                  href="#about"
                  className="inline-flex items-center gap-3 transition-colors hover:text-black"
                >
                  <Instagram className="h-5 w-5 text-black" strokeWidth={1.6} />
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  className="inline-flex items-center gap-3 transition-colors hover:text-black"
                >
                  <Facebook className="h-5 w-5 text-black" strokeWidth={1.6} />
                  Facebook
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  className="inline-flex items-center gap-3 transition-colors hover:text-black"
                >
                  <Youtube className="h-5 w-5 text-black" strokeWidth={1.6} />
                  YouTube
                </a>
              </li>
            </ul>
          </div>

          {/* Support / Explore */}
          <div className="lg:col-span-2 lg:border-l lg:border-neutral-200 lg:px-8">
            <h3 className="text-base font-semibold tracking-wide text-black sm:text-lg">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-neutral-600 sm:text-[15px]">
              <li>
                <a href="#categories" className="hover:text-black">
                  New Arrivals
                </a>
              </li>
              <li>
                <a href="#marbles" className="hover:text-black">
                  Featured Marble Lots
                </a>
              </li>
              <li>
                <a href="#clarification" className="hover:text-black">
                  How Direct Access Works
                </a>
              </li>
              <li>
                <a href="#clarification" className="hover:text-black">
                  Frequently Asked Questions
                </a>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-3 lg:border-l lg:border-neutral-200 lg:px-8">
            <h3 className="text-base font-semibold tracking-wide text-black sm:text-lg">
              Company
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-neutral-600 sm:text-[15px]">
              <li>
                <a href="#about" className="hover:text-black">
                  Our Story
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-black">
                  Kishangarh &amp; Makrana Yards
                </a>
              </li>
              <li>
                <a href="#clarification" className="hover:text-black">
                  Yard Verification Policy
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-black">
                  Terms &amp; Conditions
                </a>
              </li>
            </ul>
          </div>

          {/* Right True 3D Rotating Architectural Marble Slab */}
          <div className="flex flex-col items-center justify-center lg:col-span-2 lg:items-end">
            <div className="relative flex h-44 w-40 items-center justify-center [perspective:800px]">
              <motion.div
                animate={{ rotateY: [0, 360] }}
                transition={{
                  duration: 14,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{
                  transformStyle: "preserve-3d",
                  transform: "rotateX(-10deg)",
                }}
                className="relative h-28 w-28 will-change-transform"
              >
                {/* Front Marble Face */}
                <div
                  style={{ transform: "translateZ(10px)" }}
                  className="absolute inset-0 overflow-hidden border border-neutral-300/80 bg-[#FAF8F5] shadow-md"
                >
                  <Image
                    src="/images/arrival-statuario-vanity.jpg"
                    alt="STON Marble Block"
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-white/35" />
                  <div className="relative z-10 flex h-full w-full items-center justify-center">
                    <span className="font-serif text-base font-semibold tracking-[0.26em] text-[#161513]">
                      STON
                    </span>
                  </div>
                </div>

                {/* Back Marble Face */}
                <div
                  style={{ transform: "rotateY(180deg) translateZ(10px)" }}
                  className="absolute inset-0 overflow-hidden border border-neutral-300/80 bg-[#FAF8F5] shadow-md"
                >
                  <Image
                    src="/images/arrival-statuario-vanity.jpg"
                    alt="STON Marble Block Back"
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-white/35" />
                  <div className="relative z-10 flex h-full w-full items-center justify-center">
                    <span className="font-serif text-base font-semibold tracking-[0.26em] text-[#161513]">
                      STON
                    </span>
                  </div>
                </div>

                {/* Right Stone Edge Thickness */}
                <div
                  style={{
                    width: "20px",
                    left: "46px",
                    transform: "rotateY(90deg) translateZ(56px)",
                  }}
                  className="absolute inset-y-0 border-y border-neutral-400/50 bg-[#D8D0C5]"
                />

                {/* Left Stone Edge Thickness */}
                <div
                  style={{
                    width: "20px",
                    left: "46px",
                    transform: "rotateY(-90deg) translateZ(56px)",
                  }}
                  className="absolute inset-y-0 border-y border-neutral-400/50 bg-[#CFC6B8]"
                />

                {/* Top Stone Edge */}
                <div
                  style={{
                    height: "20px",
                    top: "46px",
                    transform: "rotateX(90deg) translateZ(56px)",
                  }}
                  className="absolute inset-x-0 border-x border-neutral-400/50 bg-[#EFEAE1]"
                />
              </motion.div>

              {/* Soft Ground Shadow */}
              <div className="pointer-events-none absolute bottom-3 h-2.5 w-24 rounded-full bg-black/15 blur-sm" />
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar + Back-to-Top */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-neutral-200 pt-7 text-xs text-neutral-600 sm:flex-row sm:text-[13px]">
          <p>&copy; {new Date().getFullYear()} STON. All rights reserved.</p>
          <p className="text-neutral-500">
            Direct Yard Exchange &middot; Made for STON
          </p>
          <div className="flex items-center gap-4">
            <p>
              Website by:{" "}
              <span className="font-semibold text-black">Go Hype Media</span>
            </p>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black text-white transition hover:bg-neutral-800"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
