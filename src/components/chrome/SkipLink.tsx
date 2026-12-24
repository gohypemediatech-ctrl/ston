"use client";

/**
 * "Skip to content" — the first Tab stop on the page, hidden until focused.
 * Points at the page's <main id="content">. Focus is moved by hand because
 * smooth scrolling intercepts in-page anchors, which stops the browser's own.
 */
export function SkipLink() {
  return (
    <a
      href="#content"
      onClick={() => document.getElementById("content")?.focus({ preventScroll: true })}
      className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-cream px-5 py-3 text-[11px] font-medium uppercase tracking-[0.22em] text-ink shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)] transition-transform duration-300 focus-visible:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
    >
      Skip to content
    </a>
  );
}
