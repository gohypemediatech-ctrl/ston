"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { ArrowUpRight, Bookmark, LogOut, User } from "lucide-react";
import type { DemoUser } from "@/components/AuthModal";
import { StonLogo } from "@/components/StonLogo";
import { setScrollLocked } from "@/components/SmoothScroll";
import { EASE_EXPO, EASE_IN_OUT } from "@/components/fx";
import { BRAND, NAV_LINKS, SUPPORT } from "@/data/site";
import { useSiteLinks } from "./useSiteLinks";

export interface SiteNavProps {
  unlockedCount: number;
  user: DemoUser | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  /** Seconds before the nav slides in (waits for the intro curtain on home). */
  entranceDelay?: number;
}

const SECTION_IDS = NAV_LINKS.map((l) => l.href.slice(1));
const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-gold";
const LAYOUT_TRANSITION = { duration: 0.85, ease: EASE_EXPO };

interface MenuOrigin {
  x: number;
  y: number;
  r: number;
}

export function SiteNav({
  unlockedCount,
  user,
  onOpenAuth,
  onLogout,
  entranceDelay = 1.75,
}: SiteNavProps) {
  const reduce = useReducedMotionSafe();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [origin, setOrigin] = useState<MenuOrigin>({ x: 0, y: 0, r: 0 });
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const { onHome, resolve, navigate } = useSiteLinks();

  // Scroll state: the pill is always visible (client reference: floating pill
  // nav from the first frame); past 80px it tightens slightly.
  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 80);
  });

  // Page may load already scrolled (refresh / restored position).
  useEffect(() => {
    const id = window.requestAnimationFrame(() =>
      setScrolled(window.scrollY > 80)
    );
    return () => window.cancelAnimationFrame(id);
  }, []);

  // Active-section indicator.
  useEffect(() => {
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        setActive(SECTION_IDS.find((id) => visible.get(id)) ?? null);
      },
      { rootMargin: "-42% 0px -56% 0px", threshold: 0 }
    );
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Fullscreen menu: lock scroll, Escape to close, auto-close at xl.
  useEffect(() => {
    if (!menuOpen) return;
    setScrollLocked(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 1280px)");
    const onMq = () => {
      if (mq.matches) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      setScrollLocked(false);
    };
  }, [menuOpen]);

  const toggleMenu = () => {
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }
    const rect = menuBtnRef.current?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 40;
    const y = rect ? rect.top + rect.height / 2 : 40;
    const r =
      Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      ) + 24;
    setOrigin({ x, y, r });
    setMenuOpen(true);
  };

  // Unlock before Lenis handles the anchor click so its scrollTo isn't ignored.
  const closeForNavigation = () => {
    setScrollLocked(false);
    setMenuOpen(false);
  };
  const onLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    closeForNavigation();
    navigate(e);
  };

  const pill = true;
  const showPillSurface = !menuOpen;
  const initial = user?.name.trim().charAt(0).toUpperCase() || "S";

  return (
    <>
      <motion.header
        layoutRoot
        className="pointer-events-none fixed inset-x-0 top-0 z-50"
        initial={false}
        animate={{ y: "0%" }}
        transition={{ duration: 0.7, ease: EASE_EXPO }}
      >
        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: -28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: entranceDelay, ease: EASE_EXPO }}
          className={scrolled ? "px-3 pt-3 sm:px-4 sm:pt-4" : "px-3 pt-4 sm:px-5 sm:pt-6"}
        >
          <motion.nav
            layout
            aria-label="Primary"
            transition={{ layout: LAYOUT_TRANSITION }}
            className={`pointer-events-auto relative mx-auto flex items-center justify-between gap-4 text-cream ${
              pill
                ? "h-14 max-w-[1200px] pl-5 pr-1.5 sm:h-16 sm:pl-7 sm:pr-2"
                : "h-20 max-w-[1440px] px-5 sm:h-24 sm:px-8 lg:px-14"
            }`}
          >
            {/* Pill surface — dark polished glass with a gold hairline */}
            <motion.span
              layout
              aria-hidden="true"
              transition={{ layout: LAYOUT_TRANSITION, opacity: { duration: 0.5 } }}
              initial={false}
              animate={{ opacity: showPillSurface ? 1 : 0 }}
              style={{ borderRadius: 999 }}
              className="pointer-events-none absolute inset-0 overflow-hidden border border-cream/10 bg-ink/[0.86] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.85)] backdrop-blur-xl backdrop-saturate-150"
            >
              <span className="absolute inset-0 bg-[linear-gradient(145deg,rgba(255,255,255,0.08),rgba(255,255,255,0.01)_45%,rgba(194,162,113,0.06))]" />
              <span className="hairline-gold absolute inset-x-[12%] bottom-0" />
              <span className="absolute inset-x-[20%] top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            </motion.span>

            {/* Left — logo */}
            <motion.a
              layout="position"
              transition={{ layout: LAYOUT_TRANSITION }}
              href={onHome ? "#top" : "/"}
              onClick={onLinkClick}
              aria-label={onHome ? "STON — back to top" : "STON — home"}
              className={`relative flex shrink-0 items-center rounded-full ${FOCUS_RING}`}
            >
              <StonLogo tone="light" size="md" />
            </motion.a>

            {/* Centre — links (xl+) */}
            <motion.ul
              layout="position"
              transition={{ layout: LAYOUT_TRANSITION }}
              className="relative hidden items-center xl:flex"
            >
              {NAV_LINKS.map((link) => {
                const isActive = active === link.href.slice(1);
                return (
                  <li key={link.href} className="relative">
                    <a
                      href={resolve(link.href)}
                      onClick={navigate}
                      aria-label={link.label}
                      aria-current={isActive ? "location" : undefined}
                      className={`group relative flex flex-col items-center px-3 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors duration-500 2xl:px-3.5 ${
                        isActive ? "text-cream" : "text-cream/70 hover:text-cream"
                      } rounded-full ${FOCUS_RING}`}
                    >
                      <RollText text={link.label} />
                      {isActive && (
                        <motion.span
                          layoutId="ston-nav-dot"
                          aria-hidden="true"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold shadow-[0_0_10px_rgba(194,162,113,0.9)]"
                        />
                      )}
                    </a>
                  </li>
                );
              })}
            </motion.ul>

            {/* Right — account, reserved badge, CTA, menu */}
            <motion.div
              layout="position"
              transition={{ layout: LAYOUT_TRANSITION }}
              className="relative flex shrink-0 items-center gap-1.5 sm:gap-2.5"
            >
              <AnimatePresence initial={false}>
                {unlockedCount > 0 && (
                  <motion.a
                    key="reserved"
                    href={resolve("#collection")}
                    onClick={onLinkClick}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.6, ease: EASE_EXPO }}
                    aria-label={`${unlockedCount} reserved lot${unlockedCount === 1 ? "" : "s"}`}
                    className={`group flex h-11 items-center gap-2 rounded-full border border-gold/35 pl-3 pr-1.5 text-cream/85 transition-colors duration-500 hover:border-gold hover:text-cream sm:h-10 ${FOCUS_RING}`}
                  >
                    <Bookmark aria-hidden="true" className="h-3.5 w-3.5 text-gold" strokeWidth={1.6} />
                    <span className="hidden text-[11px] font-medium uppercase tracking-[0.2em] 2xl:inline">
                      Reserved
                    </span>
                    <span className="grid h-7 min-w-7 place-items-center overflow-hidden rounded-full bg-rose px-1.5 text-[11px] font-semibold tabular-nums text-ink">
                      <motion.span
                        key={unlockedCount}
                        initial={{ y: -12, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.5, ease: EASE_EXPO }}
                      >
                        {unlockedCount}
                      </motion.span>
                    </span>
                  </motion.a>
                )}
              </AnimatePresence>

              <div className="hidden md:flex">
                {user ? (
                  <div className="flex h-10 items-center gap-1 rounded-full border border-cream/15 pl-1 pr-1">
                    <span
                      aria-hidden="true"
                      className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-rose to-plum font-display text-[15px] text-paper"
                    >
                      {initial}
                    </span>
                    <span className="max-w-[7.5rem] truncate px-1.5 text-[12px] tracking-[0.06em] text-cream/85">
                      {user.name}
                    </span>
                    <button
                      type="button"
                      onClick={onLogout}
                      aria-label="Log out"
                      title="Log out"
                      className={`grid h-8 w-8 cursor-pointer place-items-center rounded-full text-cream/55 transition-colors duration-300 hover:bg-white/10 hover:text-cream ${FOCUS_RING}`}
                    >
                      <LogOut aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.6} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    aria-label="Sign in"
                    className={`group flex h-10 cursor-pointer items-center gap-2 rounded-full px-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-cream/75 transition-colors duration-300 hover:text-cream ${FOCUS_RING}`}
                  >
                    <User aria-hidden="true" className="h-3.5 w-3.5 text-gold" strokeWidth={1.6} />
                    <RollText text="Sign in" />
                  </button>
                )}
              </div>

              <ExpertPill className="hidden sm:inline-flex" onClick={onLinkClick} />

              <button
                ref={menuBtnRef}
                type="button"
                onClick={toggleMenu}
                aria-expanded={menuOpen}
                aria-controls="ston-site-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                className={`relative grid h-11 w-11 cursor-pointer place-items-center rounded-full border transition-colors duration-500 xl:hidden ${
                  menuOpen
                    ? "border-gold/60 bg-white/5"
                    : "border-cream/20 hover:border-cream/50"
                } ${FOCUS_RING}`}
              >
                <span aria-hidden="true" className="relative block h-3 w-[18px]">
                  <motion.span
                    className="absolute left-0 top-0 block h-px w-full bg-white"
                    initial={false}
                    animate={menuOpen ? { y: 5.5, rotate: 45 } : { y: 0, rotate: 0 }}
                    transition={{ duration: 0.5, ease: EASE_EXPO }}
                  />
                  <motion.span
                    className="absolute bottom-0 left-0 block h-px w-full bg-white"
                    initial={false}
                    animate={
                      menuOpen
                        ? { y: -5.5, x: 0, rotate: -45, scaleX: 1 }
                        : { y: 0, x: -3, rotate: 0, scaleX: 0.66 }
                    }
                    transition={{ duration: 0.5, ease: EASE_EXPO }}
                  />
                </span>
              </button>
            </motion.div>
          </motion.nav>
        </motion.div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <FullscreenMenu
            key="menu"
            origin={origin}
            reduce={Boolean(reduce)}
            active={active}
            user={user}
            onNavigate={onLinkClick}
            onAuth={() => {
              closeForNavigation();
              onOpenAuth();
            }}
            onLogout={() => {
              onLogout();
              closeForNavigation();
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Text roll: each letter slides up, a gold twin slides in ─────────── */
function RollText({ text }: { text: string }) {
  return (
    <span aria-hidden="true" className="relative flex overflow-hidden leading-[1.3]">
      {Array.from(text).map((ch, i) => {
        const glyph = ch === " " ? "\u00A0" : ch;
        return (
          <span
            key={`${ch}-${i}`}
            className="relative inline-block transition-transform duration-[650ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full"
            style={{ transitionDelay: `${i * 16}ms` }}
          >
            <span className="block">{glyph}</span>
            <span className="absolute left-0 top-full block text-gold-soft">{glyph}</span>
          </span>
        );
      })}
    </span>
  );
}

/* ── Small plum pill CTA (StonButton look, nav-sized) ─────────────────── */
function ExpertPill({
  className,
  onClick,
}: {
  className?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const { resolve } = useSiteLinks();
  return (
    <a
      href={resolve("#contact")}
      onClick={onClick}
      className={`group relative h-10 items-center gap-2.5 overflow-hidden rounded-full bg-plum pl-5 pr-4 text-[11px] font-medium uppercase tracking-[0.2em] text-paper shadow-[0_10px_30px_-12px_rgba(91,31,58,0.9)] ring-1 ring-inset ring-rose/20 transition-colors duration-500 hover:bg-plum-deep ${FOCUS_RING} ${className ?? ""}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-full"
      />
      <span className="relative whitespace-nowrap">Talk to an expert</span>
      <ArrowUpRight
        aria-hidden="true"
        className="relative h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45"
        strokeWidth={1.6}
      />
    </a>
  );
}

/* ── Fullscreen menu (mobile / tablet) ────────────────────────────────── */
interface FullscreenMenuProps {
  origin: MenuOrigin;
  reduce: boolean;
  active: string | null;
  user: DemoUser | null;
  onNavigate: (e: MouseEvent<HTMLAnchorElement>) => void;
  onAuth: () => void;
  onLogout: () => void;
}

function FullscreenMenu({
  origin,
  reduce,
  active,
  user,
  onNavigate,
  onAuth,
  onLogout,
}: FullscreenMenuProps) {
  const closed = `circle(0px at ${origin.x}px ${origin.y}px)`;
  const open = `circle(${origin.r}px at ${origin.x}px ${origin.y}px)`;
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const { resolve } = useSiteLinks();

  useEffect(() => {
    const t = window.setTimeout(() => firstLinkRef.current?.focus({ preventScroll: true }), 450);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <motion.div
      id="ston-site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      data-lenis-prevent
      className="fixed inset-0 z-[49] overflow-y-auto overscroll-contain bg-ink text-cream xl:hidden"
      initial={reduce ? { opacity: 0 } : { clipPath: closed }}
      animate={reduce ? { opacity: 1 } : { clipPath: open }}
      exit={
        reduce
          ? { opacity: 0, transition: { duration: 0.25 } }
          : { clipPath: closed, transition: { duration: 0.75, ease: EASE_IN_OUT, delay: 0.1 } }
      }
      transition={{ duration: 0.95, ease: EASE_IN_OUT }}
    >
      {/* Depth layers */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute inset-y-0 right-0 w-full md:w-[46%]"
          initial={reduce ? false : { scale: 1.25, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.6, ease: EASE_EXPO, delay: 0.15 }}
        >
          <Image
            src="/images/editorial-nero.jpg"
            alt=""
            fill
            sizes="(min-width: 768px) 46vw, 100vw"
            className="object-cover opacity-[0.16] md:opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-ink/20 md:via-ink/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/60" />
        </motion.div>
        <div className="absolute -left-40 top-1/3 h-[38rem] w-[38rem] rounded-full bg-plum/25 blur-[120px]" />
        <motion.span
          className="absolute -bottom-[0.18em] right-[-0.04em] hidden select-none font-display text-[clamp(9rem,34vw,22rem)] font-light leading-none text-outline-cream opacity-30 sm:block"
          initial={reduce ? false : { y: "30%", opacity: 0 }}
          animate={{ y: "0%", opacity: 0.3 }}
          transition={{ duration: 1.4, ease: EASE_EXPO, delay: 0.35 }}
        >
          STON
        </motion.span>
      </div>

      <div className="site-container relative flex min-h-full flex-col pb-8 pt-24 sm:pt-32">
        <motion.p
          className="eyebrow flex items-center gap-3 text-gold"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: EASE_EXPO }}
        >
          Menu
        </motion.p>

        <nav aria-label="Site menu links" className="mt-6 sm:mt-10">
          <ul className="border-t border-cream/10">
            {NAV_LINKS.map((link, i) => {
              const isActive = active === link.href.slice(1);
              return (
                <li
                  key={link.href}
                  className="overflow-hidden border-b border-cream/10"
                  style={{ perspective: 900 }}
                >
                  <motion.a
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={resolve(link.href)}
                    onClick={onNavigate}
                    aria-current={isActive ? "location" : undefined}
                    className="group flex origin-bottom items-baseline gap-4 py-2 outline-none focus-visible:bg-white/5 sm:gap-8 sm:py-2.5"
                    initial={reduce ? { opacity: 0 } : { y: "105%", rotateX: -75, opacity: 0 }}
                    animate={{ y: "0%", rotateX: 0, opacity: 1 }}
                    exit={
                      reduce
                        ? { opacity: 0 }
                        : { y: "-60%", opacity: 0, transition: { duration: 0.4, ease: EASE_IN_OUT, delay: i * 0.025 } }
                    }
                    transition={{ duration: 1.1, ease: EASE_EXPO, delay: 0.28 + i * 0.065 }}
                  >
                    <span className="w-7 shrink-0 font-sans text-[11px] font-medium tabular-nums tracking-[0.2em] text-gold/80 sm:w-10">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`font-display text-[clamp(2.4rem,min(10.5vw,7.6vh),5.25rem)] font-light leading-[1.04] tracking-[-0.02em] transition-[transform,color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3 group-hover:text-gold-soft group-focus-visible:translate-x-3 ${
                        isActive ? "text-gold-soft" : ""
                      }`}
                    >
                      {link.label}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="ml-auto h-5 w-5 shrink-0 -translate-x-2 self-center text-gold opacity-0 transition duration-500 group-hover:translate-x-0 group-hover:rotate-45 group-hover:opacity-100"
                      strokeWidth={1.4}
                    />
                  </motion.a>
                </li>
              );
            })}
          </ul>
        </nav>

        <motion.div
          className="mt-auto grid gap-6 pt-10 sm:grid-cols-2 sm:items-end"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          transition={{ duration: 1, delay: 0.7, ease: EASE_EXPO }}
        >
          <div>
            <p className="eyebrow text-cream/45">Account</p>
            {user ? (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="font-display text-2xl font-light">
                  Signed in as <em className="text-gold-soft">{user.name}</em>
                </span>
                <button
                  type="button"
                  onClick={onLogout}
                  className={`inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-cream/20 px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-cream/80 transition-colors hover:border-cream hover:text-cream ${FOCUS_RING}`}
                >
                  <LogOut aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.6} />
                  Log out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onAuth}
                className={`mt-3 inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-full border border-cream/25 px-6 text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors duration-500 hover:border-cream hover:bg-white hover:text-ink ${FOCUS_RING}`}
              >
                <User aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.6} />
                Sign in
              </button>
            )}
          </div>

          <div className="sm:text-right">
            <p className="eyebrow text-cream/45">{SUPPORT.eyebrow}</p>
            <a
              href={resolve("#contact")}
              onClick={onNavigate}
              className={`group mt-3 inline-flex items-center gap-2 font-display text-2xl font-light text-cream transition-colors hover:text-gold-soft sm:text-3xl ${FOCUS_RING}`}
            >
              {SUPPORT.title}
              <ArrowUpRight
                aria-hidden="true"
                className="h-5 w-5 text-gold transition-transform duration-500 group-hover:rotate-45"
                strokeWidth={1.4}
              />
            </a>
            <p className="mt-2 flex items-center gap-2 text-[13px] text-cream/55 sm:justify-end">
              <span className="relative inline-flex h-2 w-2">
                <span className="animate-pulse-ring absolute inset-0 rounded-full bg-rose" />
                <span className="relative h-2 w-2 rounded-full bg-rose" />
              </span>
              {SUPPORT.live}
            </p>
          </div>

          <p className="eyebrow hidden border-t border-cream/10 pt-5 text-cream/35 sm:col-span-2 sm:block">
            {BRAND.tagline} · {BRAND.footerTagline}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
