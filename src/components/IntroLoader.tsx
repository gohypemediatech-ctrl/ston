"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { StonLogo } from "@/components/StonLogo";

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export function IntroLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1250);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="ston-intro-loader"
          initial={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#ECECE8]"
          aria-hidden="true"
        >
          {/* Subtle Architectural Stone-Cut Corner Linework */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 1440 800"
            preserveAspectRatio="none"
            fill="none"
          >
            <motion.path
              d="M0 360 H56 Q96 360 96 320 V140 Q96 100 136 100 H510 Q550 100 550 60 V0"
              stroke="#D6D3CC"
              strokeWidth="1"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.0, ease: EDITORIAL_EASE }}
            />
            <motion.path
              d="M840 0 V120 Q840 160 880 160 H1250 Q1290 160 1290 200 V315 Q1290 355 1330 355 H1440"
              stroke="#D6D3CC"
              strokeWidth="1"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.0, delay: 0.08, ease: EDITORIAL_EASE }}
            />
            <motion.path
              d="M0 620 H200 Q240 620 240 660 V710 L140 800"
              stroke="#D6D3CC"
              strokeWidth="1"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.12, ease: EDITORIAL_EASE }}
            />
            <motion.path
              d="M990 800 V660 Q990 620 1030 620 H1340 Q1380 620 1440 670"
              stroke="#D6D3CC"
              strokeWidth="1"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.12, ease: EDITORIAL_EASE }}
            />
          </svg>

          {/* Left Gold Hairline Rule */}
          <motion.span
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.85, delay: 0.1, ease: EDITORIAL_EASE }}
            style={{ transformOrigin: "left center" }}
            className="pointer-events-none absolute left-0 top-1/2 h-[1.5px] w-[14vw] -translate-y-1/2 bg-[#B09168] sm:w-[16vw]"
          />

          {/* Right Obsidian Hairline Rule */}
          <motion.span
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.85, delay: 0.1, ease: EDITORIAL_EASE }}
            style={{ transformOrigin: "right center" }}
            className="pointer-events-none absolute right-0 top-1/2 h-[1.5px] w-[14vw] -translate-y-1/2 bg-[#161513] sm:w-[16vw]"
          />

          {/* Centered Brand Logo Reveal */}
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.7, delay: 0.12, ease: EDITORIAL_EASE }}
            className="relative z-10 px-6"
          >
            <StonLogo size="lg" showSubtitle tone="dark" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
