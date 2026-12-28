"use client";

import { useEffect, useState } from "react";
import { Menu, MessageCircle, X } from "lucide-react";
import type { DemoUser } from "@/components/AuthModal";
import { useSiteLinks } from "./useSiteLinks";

export interface SiteNavProps {
  unlockedCount: number;
  user: DemoUser | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  entranceDelay?: number;
}

const PRIMARY_LINKS = [
  { label: "STON Finds", href: "#collection" },
  { label: "STON Source", href: "#visualize" },
  { label: "STON Price Check", href: "#how" },
];

const SECONDARY_LINKS = [
  { label: "How It Works", href: "#how" },
  { label: "About", href: "#story" },
];

export function SiteNav(_props: SiteNavProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { onHome, resolve, navigate } = useSiteLinks();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = scrolled || mobileOpen || !onHome;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 w-full transition-colors duration-200 ${
        solid
          ? "border-b border-[#E5DDD0] bg-[#FAF8F5]/95 text-[#0D2B22] backdrop-blur-md"
          : "bg-[#FAF8F5]/75 text-[#0D2B22] backdrop-blur-md"
      }`}
    >
      <div className="site-container flex h-16 items-center justify-between gap-3">
        {/* Left: STON® | CONFIDENT STONE DECISIONS */}
        <a
          href={resolve("#top")}
          onClick={(e) => {
            setMobileOpen(false);
            navigate(e);
          }}
          className="flex shrink-0 items-center gap-3 text-[#0D2B22]"
        >
          <span className="font-sans text-xl font-bold tracking-tight text-[#0D2B22] sm:text-2xl">
            STON<sup className="ml-0.5 text-[10px] font-medium">®</sup>
          </span>
          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-[#0D2B22]/25 sm:inline-block lg:hidden xl:inline-block"
          />
          <span className="hidden whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.2em] text-[#354942] sm:inline-block lg:hidden xl:inline-block xl:text-[11px]">
            CONFIDENT STONE DECISIONS
          </span>
        </a>

        {/* Right: Nav Links + Get in Touch Pill */}
        <div className="flex items-center gap-3 lg:gap-4 xl:gap-6">
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-4 lg:flex xl:gap-6"
          >
            {PRIMARY_LINKS.map((link) => (
              <a
                key={link.label}
                href={resolve(link.href)}
                onClick={navigate}
                className="whitespace-nowrap text-xs font-medium text-[#0D2B22]/85 transition-colors hover:text-[#9E6F24] xl:text-[13px]"
              >
                {link.label}
              </a>
            ))}

            <span aria-hidden="true" className="h-4 w-px bg-[#0D2B22]/20" />

            {SECONDARY_LINKS.map((link) => (
              <a
                key={link.label}
                href={resolve(link.href)}
                onClick={navigate}
                className="whitespace-nowrap text-xs font-medium text-[#0D2B22]/85 transition-colors hover:text-[#9E6F24] xl:text-[13px]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <a
            href={resolve("#contact")}
            onClick={(e) => {
              setMobileOpen(false);
              navigate(e);
            }}
            className="hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#0D2B22] px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#143F32] sm:inline-flex xl:px-5 xl:py-2.5 xl:text-[13px]"
          >
            <MessageCircle className="h-3.5 w-3.5 xl:h-4 xl:w-4" aria-hidden="true" />
            Get in Touch
          </a>

          {/* Mobile & Tablet Hamburger */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#0D2B22]/25 text-[#0D2B22] sm:h-10 sm:w-10 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E5DDD0] bg-[#FAF8F5] px-5 pb-6 pt-4 text-[#0D2B22] lg:hidden">
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#9E6F24] sm:hidden">
            CONFIDENT STONE DECISIONS
          </p>
          <nav className="flex flex-col gap-2.5">
            {[...PRIMARY_LINKS, ...SECONDARY_LINKS].map((link) => (
              <a
                key={link.label}
                href={resolve(link.href)}
                onClick={(e) => {
                  setMobileOpen(false);
                  navigate(e);
                }}
                className="border-b border-[#E5DDD0] py-2 text-sm font-medium text-[#0D2B22] hover:text-[#9E6F24]"
              >
                {link.label}
              </a>
            ))}
            <a
              href={resolve("#contact")}
              onClick={(e) => {
                setMobileOpen(false);
                navigate(e);
              }}
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-[#0D2B22] px-5 py-3 text-sm font-medium text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Get in Touch
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
