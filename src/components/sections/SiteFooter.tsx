"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { SPRING_SCROLL, StonButton } from "@/components/fx";
import { BRAND, FOOTER_LINKS } from "@/data/site";
import { useSiteLinks } from "@/components/chrome/useSiteLinks";
import { scrollToPageEnd } from "@/components/SmoothScroll";

const BOTTOM_LINKS = [
  { label: "WhatsApp", href: BRAND.whatsapp, external: true },
  { label: "Terms", href: "#footer", external: false },
  { label: "Privacy", href: "#footer", external: false },
  { label: "Refer us", href: "#contact", external: false },
];

/**
 * Footer — "curtain reveal". The outer <footer> reserves space and clips; the
 * inner layer is position:fixed to the viewport bottom, so as the last section
 * scrolls away the footer appears as if it was always lying underneath.
 * A giant STON wordmark rises out of the floor in 3D and draws its strokes.
 *
 * If the footer content is taller than the viewport (very short screens) the
 * curtain is switched off and the footer flows normally.
 */
export function SiteFooter() {
  const { resolve, navigate } = useSiteLinks();
  const footerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const [curtain, setCurtain] = useState<{ on: boolean; h: number }>({
    on: false,
    h: 0,
  });

  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    const measure = () => {
      const h = Math.ceil(inner.getBoundingClientRect().height);
      const on = h > 0 && h <= window.innerHeight;
      setCurtain((prev) => (prev.on === on && prev.h === h ? prev : { on, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(inner);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const p = useSpring(scrollYProgress, SPRING_SCROLL);

  // Layered depth: each band travels a different distance as it is revealed.
  const topY = useTransform(p, [0, 1], [110, 0]);
  const midY = useTransform(p, [0, 1], [60, 0]);
  const bgScale = useTransform(p, [0, 1], [1.22, 1]);
  const bgY = useTransform(p, [0, 1], ["-8%", "0%"]);
  const markY = useTransform(p, [0, 1], ["16%", "0%"]);
  const [fillPct, setFillPct] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const footerEl = footerRef.current;
      if (!footerEl) return;
      const rect = footerEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // 0 when footer hasn't reached bottom of viewport; 1 when footer is fully scrolled to bottom
      const total = Math.max(rect.height, 1);
      const visible = Math.min(Math.max(vh - rect.top, 0), total);
      // Start filling after top 30% of footer is revealed, reach 100% at the very bottom
      const raw = (visible / total - 0.3) / 0.7;
      const clamped = Math.min(Math.max(raw, 0), 1);
      setFillPct(Math.round(clamped * 1000) / 10);
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      id="footer"
      // The curtain is fixed under the page until scrolled to, so the browser
      // won't scroll a focused footer link into view on its own: do it here.
      onFocus={() => {
        const el = footerRef.current;
        if (curtain.on && el && el.getBoundingClientRect().bottom - window.innerHeight > 1) {
          scrollToPageEnd();
        }
      }}
      className="relative bg-ink text-cream"
      style={{
        height: curtain.on ? curtain.h : undefined,
        clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
      }}
    >
      <div
        ref={innerRef}
        className={`${
          curtain.on ? "fixed bottom-0 left-0" : "relative"
        } w-full overflow-hidden`}
      >
        <div className="relative flex min-h-[min(100svh,820px)] flex-col">
          {/* ── Depth layers ─────────────────────────────────── */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <motion.div
              className="absolute inset-0"
              style={reduce ? undefined : { scale: bgScale, y: bgY }}
            >
              <Image
                src="/images/editorial-nero.jpg"
                alt=""
                fill
                sizes="100vw"
                className="object-cover object-[50%_35%] opacity-[0.28]"
              />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/80 to-ink" />
            <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(91,31,58,0.45),transparent_70%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(40%_35%_at_85%_100%,rgba(215,156,177,0.14),transparent_70%)]" />
          </div>

          <div className="site-container relative flex flex-1 flex-col pt-16 sm:pt-20 lg:pt-24">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
              {/* ── Tagline + back to top (moves the most) ──────── */}
              <motion.div
                style={reduce ? undefined : { y: topY }}
                className="lg:col-span-7"
              >
                <div className="flex items-center gap-4">
                  <span className="eyebrow text-cream/55">{BRAND.tagline}</span>
                </div>
                <FooterTagline text={BRAND.footerTagline} />
                <div className="mt-7 lg:mt-9">
                  <StonButton href="#top" variant="ghost-cream" size="lg">
                    Back to top
                  </StonButton>
                </div>
              </motion.div>

              {/* ── Link columns (nearer, moves less) ───────────── */}
              <motion.nav
                aria-label="Footer"
                style={reduce ? undefined : { y: midY }}
                className="grid grid-cols-3 gap-5 border-t border-cream/10 pt-8 sm:gap-10 lg:col-span-5 lg:col-start-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-1 xl:pl-12"
              >
                {FOOTER_LINKS.map((col) => (
                  <div key={col.title}>
                    <p className="eyebrow text-gold-soft/80">{col.title}</p>
                    <ul role="list" className="mt-4 lg:mt-6">
                      {col.links.map((l) => (
                        <li key={l.label}>
                          <FooterLink href={l.href}>{l.label}</FooterLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </motion.nav>
            </div>

            <div className="min-h-6 flex-1 lg:min-h-10" />
          </div>

          {/* ── Giant wordmark rising & filling with white on scroll ── */}
          <div
            aria-hidden="true"
            className="relative w-full overflow-hidden px-[3vw]"
          >
            <motion.div
              style={reduce ? undefined : { y: markY }}
              className="relative pb-[1.2vw] pt-[1.5vw]"
            >
              <GiantWordmark fillPct={fillPct} />
            </motion.div>
          </div>

          {/* ── Bottom bar ─────────────────────────────────── */}
          <div className="relative border-t border-cream/10">
            <div className="site-container flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[12px] tracking-wide text-cream/45">
                {BRAND.copyright}
              </p>
              <ul role="list" className="-mx-2 flex flex-wrap items-center">
                {BOTTOM_LINKS.map((l) => (
                  <li key={l.label}>
                    <a
                      href={resolve(l.href)}
                      onClick={navigate}
                      {...(l.external
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                      className="group relative inline-flex min-h-11 items-center px-2 text-[11px] font-medium uppercase tracking-[0.24em] text-cream/55 transition-colors duration-500 hover:text-cream focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold sm:px-3"
                    >
                      {l.label}
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2.5 left-2 right-2 h-px origin-right scale-x-0 bg-gold transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:origin-left group-hover:scale-x-100 sm:left-3 sm:right-3"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ───────────────────────────────────────────────────────────────────── */

function FooterTagline({ text }: { text: string }) {
  // "Sourced across continents. Delivered across India." → two lines,
  // the second set in gold.
  const parts = text.split(/(?<=\.)\s+/);
  return (
    <p className="mt-5 max-w-[18ch] font-display text-[clamp(2.05rem,3.1vw,3.05rem)] font-light leading-[0.98] tracking-[-0.02em] text-cream lg:max-w-none">
      {parts.map((part, i) => (
        <span
          key={part}
          className={`block ${i === parts.length - 1 && parts.length > 1 ? "text-vein" : ""}`}
        >
          {part}
        </span>
      ))}
    </p>
  );
}

function FooterLink({ href, children }: { href: string; children: string }) {
  const { resolve, navigate } = useSiteLinks();
  return (
    <a
      href={resolve(href)}
      onClick={navigate}
      className="group relative inline-flex min-h-11 items-center text-[14px] font-light text-cream/70 transition-colors duration-500 hover:text-cream focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-gold sm:text-[15px] lg:min-h-10"
    >
      <span className="relative">
        {children}
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-gold transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:origin-left group-hover:scale-x-100"
        />
      </span>
    </a>
  );
}

function GiantWordmark({ fillPct }: { fillPct: number }) {
  const topClip = `${Math.max(0, 100 - fillPct)}%`;
  return (
    <div className="relative flex w-full select-none items-center justify-center">
      <div className="relative inline-block font-sans text-[23vw] font-bold leading-[0.84] tracking-[-0.04em] sm:text-[22vw] lg:text-[20vw]">
        {/* Empty outlined base — visible before white fills in */}
        <span
          className="block text-transparent"
          style={{
            WebkitTextStroke: "1.5px rgba(243, 238, 231, 0.35)",
          }}
        >
          STON
        </span>

        {/* Solid white fill rising from bottom to top as you scroll down */}
        <span
          className="pointer-events-none absolute inset-0 block text-white"
          style={{
            clipPath: `inset(${topClip} 0% 0% 0%)`,
            WebkitClipPath: `inset(${topClip} 0% 0% 0%)`,
          }}
        >
          STON
        </span>
      </div>
    </div>
  );
}
