"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";

/**
 * One place for the site's motion language:
 *   · smooth scroll (Lenis) — wheel only; touch keeps native momentum
 *   · in-page anchors glide (and respect the fixed nav)
 *   · [data-reveal] elements animate in once when they enter the viewport
 *   · [data-parallax="0.1"] elements drift relative to scroll
 *   · [data-progress] elements get `--progress` (0→1) while they travel through the viewport:
 *     0 when their top reaches 85% of the viewport height, 1 when their bottom passes 45%.
 *     Override with data-progress="start,end" (fractions of the viewport height).
 * Everything is off under prefers-reduced-motion; content is never hidden without JS
 * (the hidden start state only applies once <html> has .motion-ready).
 */

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

export function scrollToHash(hash: string, immediate = false) {
  const target = hash && document.querySelector<HTMLElement>(decodeURIComponent(hash));
  if (!target) return false;
  // Nav offset comes from `scroll-padding-top` on <html>, which both Lenis and native scrolling honour.
  if (lenis) lenis.scrollTo(target, { immediate, duration: 1.4 });
  else target.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
  return true;
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // Smooth scroll + anchor links + parallax
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("motion-ready");
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, autoRaf: false });
    }

    // Capture phase: runs before Next's <Link> handler, so same-page hash links glide instead of jumping.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a[href*='#']") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.closest("[data-menu]")) return; // the menu handles its own links
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      if (scrollToHash(url.hash)) {
        e.preventDefault();
        history.pushState(null, "", url.hash === "#top" ? url.pathname : url.hash);
      }
    };
    document.addEventListener("click", onClick, true);

    // Parallax: transforms written directly in the same rAF as Lenis
    const parallax = reduced ? [] : Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    const applyParallax = () => {
      const vh = window.innerHeight;
      for (const el of parallax) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const speed = Number(el.dataset.parallax) || 0.1;
        const offset = (r.top + r.height / 2 - vh / 2) * -speed;
        el.style.translate = `0 ${offset.toFixed(1)}px`;
      }
    };

    // Scroll progress: CSS reads --progress (quote highlighting, timeline fill, …)
    const progressEls = Array.from(document.querySelectorAll<HTMLElement>("[data-progress]"));
    const lastProgress = new WeakMap<HTMLElement, string>();
    const applyProgress = () => {
      const vh = window.innerHeight;
      for (const el of progressEls) {
        let value = "1";
        if (!reduced) {
          const [a, b] = (el.dataset.progress || "0.85,0.45").split(",").map(Number);
          const r = el.getBoundingClientRect();
          const start = vh * (a || 0.85);
          const end = vh * (b || 0.45);
          const p = (start - r.top) / Math.max(1, r.height + start - end);
          value = Math.min(1, Math.max(0, p)).toFixed(4);
        }
        if (lastProgress.get(el) !== value) {
          lastProgress.set(el, value);
          el.style.setProperty("--progress", value);
        }
      }
    };

    let frame = 0;
    const loop = (time: number) => {
      lenis?.raf(time);
      if (parallax.length) applyParallax();
      if (progressEls.length) applyProgress();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", onClick, true);
      lenis?.destroy();
      lenis = null;
      parallax.forEach((el) => (el.style.translate = ""));
      progressEls.forEach((el) => el.style.removeProperty("--progress"));
    };
  }, [pathname]);

  // Arriving with a hash (e.g. after a language switch): land on the section, offset for the nav.
  useEffect(() => {
    if (location.hash) requestAnimationFrame(() => scrollToHash(location.hash, true));
  }, [pathname]);

  // Reveal on enter — one observer for the whole page
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return children;
}
