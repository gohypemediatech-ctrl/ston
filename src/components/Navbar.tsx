"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  Unlock,
  User,
  X,
} from "lucide-react";
import type { DemoUser } from "@/components/AuthModal";
import { StonLogo } from "@/components/StonLogo";

interface NavbarProps {
  unlockedCount: number;
  user: DemoUser | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

const navLinks = [
  { label: "New Arrival", href: "#categories" },
  { label: "Marble Lots", href: "#marbles" },
  { label: "How It Works", href: "#clarification" },
  { label: "About Us", href: "#about" },
];

const announcements = [
  "VERIFIED MARBLE YARDS · 0% COMMISSION DIRECT ACCESS",
  "ITALIAN STATUARIO, CALACATTA & MAKRANA ALBETA",
  "LIVE PER SQ.FT STOCK · KISHANGARH TO SILVASSA",
  "UNLOCK DIRECT VENDOR PHONE, WHATSAPP & YARD ADDRESS",
];

export function Navbar({
  unlockedCount,
  user,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [announcementIdx, setAnnouncementIdx] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % announcements.length);
    }, 3200);
    return () => window.clearInterval(interval);
  }, []);

  const isSolid = scrolled || mobileOpen;

  return (
    <header className="fixed left-0 right-0 top-0 z-40 w-full">
      {/* Top Vertical-Rotating Black Announcement Bar */}
      <div className="flex h-7 items-center justify-center overflow-hidden bg-black px-4 text-center text-[10px] font-medium uppercase tracking-[0.22em] text-white">
        <AnimatePresence mode="wait">
          <motion.span
            key={announcements[announcementIdx]}
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="block truncate whitespace-nowrap"
          >
            {announcements[announcementIdx]}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* End-to-End Transparent -> Solid White Navbar */}
      <div
        className={`w-full transition-all duration-300 ${
          isSolid
            ? "border-b border-neutral-200 bg-white text-black shadow-xs"
            : "bg-transparent text-white"
        }`}
      >
        <div className="grid h-14 w-full grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:h-16 sm:px-6 lg:px-10">
          {/* Left: Desktop Nav Links / Mobile Menu Button */}
          <div className="flex min-w-0 items-center">
            <nav className="hidden items-center gap-5 xl:flex 2xl:gap-8">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={`whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] transition-opacity hover:opacity-65 ${
                    isSolid ? "text-black" : "text-white"
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              aria-label="Toggle Menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`inline-flex cursor-pointer items-center justify-center p-1.5 xl:hidden ${
                isSolid ? "text-black" : "text-white"
              }`}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Center: STON Logo */}
          <div className="flex justify-center">
            <a href="#" aria-label="STON Marble Exchange Home">
              <StonLogo
                size="md"
                showSubtitle={false}
                tone={isSolid ? "dark" : "light"}
              />
            </a>
          </div>

          {/* Right: Minimal Icon Actions */}
          <div className="flex items-center justify-end gap-4 sm:gap-5">
            <a
              href="#marbles"
              aria-label="Search Marble Lots"
              className="hidden transition-opacity hover:opacity-65 sm:inline-flex"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </a>

            {user ? (
              <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider">
                <span className="hidden sm:inline">{user.name}</span>
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Logout"
                  title={`Logout (${user.name})`}
                  className="cursor-pointer transition-opacity hover:opacity-65"
                >
                  <LogOut className="h-[18px] w-[18px]" strokeWidth={1.6} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                aria-label="Login"
                title="Login"
                className="cursor-pointer transition-opacity hover:opacity-65"
              >
                <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
              </button>
            )}

            {unlockedCount > 0 && (
              <a
                href="#marbles"
                aria-label={`${unlockedCount} Vendors Unlocked`}
                title={`${unlockedCount} Vendor${unlockedCount > 1 ? "s" : ""} Unlocked`}
                className="relative inline-flex items-center transition-opacity hover:opacity-65"
              >
                <Unlock className="h-[18px] w-[18px]" strokeWidth={1.6} />
                <span
                  className={`ml-1 text-[10px] font-semibold ${
                    isSolid ? "text-black" : "text-white"
                  }`}
                >
                  {unlockedCount}
                </span>
              </a>
            )}

            <a
              href="#marbles"
              aria-label="Explore Marble Lots"
              title="Explore Marble Lots"
              className="transition-opacity hover:opacity-65"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </a>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-neutral-200 bg-white px-5 py-5 text-black xl:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-black"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 border-t border-neutral-200 pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileOpen(false);
                  }}
                  className="flex w-full items-center justify-between border border-neutral-300 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-black"
                >
                  <span>Signed in as {user.name}</span>
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onOpenAuth();
                    setMobileOpen(false);
                  }}
                  className="w-full border border-black px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-black"
                >
                  Login / Register
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
