"use client";

import type { MouseEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { HOME_SECTION_IDS } from "@/data/site";
import { resetSmoothScroll } from "@/components/SmoothScroll";

/**
 * Home-section links ("#collection") work on every page: on the home page
 * they stay in-page hashes (Lenis smooth-scrolls to them); elsewhere they
 * resolve to "/#collection" and navigate client-side.
 */
export function useSiteLinks() {
  const pathname = usePathname();
  const router = useRouter();
  const onHome = pathname === "/";

  const resolve = (href: string) => {
    if (onHome || !href.startsWith("#")) return href;
    return HOME_SECTION_IDS.includes(href.slice(1)) ? `/${href}` : href;
  };

  /** onClick for <a>: client-side navigation for internal paths. */
  const navigate = (e: MouseEvent<HTMLAnchorElement>) => {
    const a = e.currentTarget;
    const href = a.getAttribute("href") ?? "";
    if (
      !href.startsWith("/") ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      a.target === "_blank"
    ) {
      return;
    }
    e.preventDefault();
    resetSmoothScroll();
    router.push(href);
  };

  return { onHome, resolve, navigate };
}
