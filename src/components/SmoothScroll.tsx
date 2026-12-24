"use client";

import { useEffect } from "react";
import Lenis from "lenis";

declare global {
  interface Window {
    /** Global Lenis instance — call `window.__lenis?.stop()` / `.start()` for modals. */
    __lenis?: Lenis;
  }
}

/** Pause / resume smooth scrolling (e.g. while a modal is open). */
export function setScrollLocked(locked: boolean) {
  const lenis = window.__lenis;
  if (locked) {
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
  } else {
    lenis?.start();
    document.documentElement.style.overflow = "";
  }
}

/**
 * Stop any smooth-scroll glide and sync Lenis to the page. Call before a
 * client-side route change, or Lenis's next frame undoes the router's scroll.
 */
export function resetSmoothScroll() {
  window.__lenis?.reset();
}

/** Jump (no glide) to the very bottom of the page. */
export function scrollToPageEnd() {
  const end = document.documentElement.scrollHeight;
  if (window.__lenis) window.__lenis.scrollTo(end, { immediate: true, force: true });
  else window.scrollTo(0, end);
}

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      anchors: { offset: 0 },
    });
    window.__lenis = lenis;

    // Links to another page: stop the glide first so the router's scroll
    // (to the top, or to a "/#section" hash) sticks. Capture phase runs
    // before next/link's own click handler.
    const onClickCapture = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement)) return;
      const url = new URL(a.href, location.href);
      if (url.origin === location.origin && url.pathname !== location.pathname) {
        lenis.reset();
      }
    };
    const onPopState = () => lenis.reset();
    document.addEventListener("click", onClickCapture, true);
    window.addEventListener("popstate", onPopState);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };

    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("popstate", onPopState);
      lenis.destroy();
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, []);

  return null;
}
