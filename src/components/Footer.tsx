"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { StonLogo } from "@/components/StonLogo";

export function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Subscribed to STON yard updates!");
    setEmail("");
  };

  return (
    <footer className="border-t border-neutral-200 bg-[#F6F5F0] text-black">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Top Newsletter Bar (FAVIOR style) */}
        <div className="flex flex-col justify-between gap-6 border-b border-neutral-300 pb-10 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black">
              JOIN YARD STOCK ALERTS
            </p>
            <p className="mt-1 text-xs text-neutral-600">
              Get notified when new Italian &amp; Makrana marble lots arrive at
              verified yards.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="flex w-full max-w-md items-center gap-2"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full border border-neutral-300 bg-white px-4 py-2.5 text-xs text-black placeholder:text-neutral-400 focus:border-black focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 bg-black px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-neutral-800"
            >
              Subscribe
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* 4-Column Links */}
        <div className="grid gap-8 py-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <StonLogo size="md" showSubtitle />
            <p className="mt-4 text-xs leading-relaxed text-neutral-600">
              India&apos;s direct marble yard exchange for kitchens, staircases,
              and architectural flooring.
            </p>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black">
              EXPLORE
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-neutral-600">
              <li>
                <a href="#categories" className="hover:text-black">
                  New Arrival
                </a>
              </li>
              <li>
                <a href="#marbles" className="hover:text-black">
                  Marble Lots
                </a>
              </li>
              <li>
                <a href="#clarification" className="hover:text-black">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-black">
                  About Company
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black">
              APPLICATIONS
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-neutral-600">
              <li>Kitchen Countertops</li>
              <li>Staircase &amp; Risers</li>
              <li>Living &amp; Hall Flooring</li>
              <li>Feature Walls</li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black">
              MAJOR HUBS
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-neutral-600">
              <li>Kishangarh Marble Mandi</li>
              <li>Makrana Heritage Quarries</li>
              <li>Udaipur &amp; Sukher Yards</li>
              <li>Silvassa &amp; Hyderabad Depots</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-neutral-300 pt-6 text-[11px] uppercase tracking-[0.14em] text-neutral-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} STON MARBLE EXCHANGE</p>
          <p>DIRECT YARD ACCESS PLATFORM</p>
        </div>
      </div>
    </footer>
  );
}
