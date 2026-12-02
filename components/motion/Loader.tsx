"use client";

import { useEffect, useRef } from "react";
import { Label } from "@/components/ui/Label";
import { Wordmark } from "@/components/ui/Wordmark";
import { getLenis } from "./MotionProvider";
import { HERO_READY_EVENT, LOADED_KEY } from "./loading";

/**
 * Loading screen — only when real assets are loading.
 * The inline head script decides before first paint (html[data-loading]): first visit to the
 * home page in this session, no #hash, no reduced motion. Otherwise this renders nothing visible.
 *
 * Progress is honest: three real milestones — web fonts ready, page loaded, 3D code (three.js) loaded.
 * The counter eases toward the real value; there is no minimum duration.
 * Failsafes: 6 s here, and the head script removes the attribute after 9 s even if React never runs.
 */
export function Loader({ label }: { label: string }) {
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (root.getAttribute("data-loading") !== "") return;

    const steps = { fonts: false, page: false, hero: false };
    let target = 0;
    let shown = 0;
    let raf = 0;
    let exitTimer = 0;
    const mark = (k: keyof typeof steps) => {
      steps[k] = true;
      target = Object.values(steps).filter(Boolean).length / 3;
    };

    const onHero = () => mark("hero");
    const onLoad = () => mark("page");
    if (document.fonts) document.fonts.ready.then(() => mark("fonts"));
    else mark("fonts");
    if (window.__pmHeroReady) mark("hero");
    else window.addEventListener(HERO_READY_EVENT, onHero, { once: true });
    if (document.readyState === "complete") mark("page");
    else window.addEventListener("load", onLoad, { once: true });
    const failsafe = window.setTimeout(() => {
      (Object.keys(steps) as (keyof typeof steps)[]).forEach(mark);
    }, 6000);

    const lenisTimer = requestAnimationFrame(() => getLenis()?.stop());

    const finish = () => {
      try {
        sessionStorage.setItem(LOADED_KEY, "1");
      } catch {
        /* private mode — loader may show again next visit, harmless */
      }
      root.setAttribute("data-loading", "done");
      getLenis()?.start();
      exitTimer = window.setTimeout(() => root.removeAttribute("data-loading"), 1000);
    };

    // Time-based easing (not per frame) — throttled/background tabs still finish promptly.
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(1, (now - last) / 1000);
      last = now;
      shown += (target - shown) * (1 - Math.exp(-dt * 9));
      if (target - shown < 0.003) shown = target;
      if (num.current) num.current.textContent = String(Math.round(shown * 100)).padStart(3, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${shown})`;
      if (shown >= 1) return finish();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(lenisTimer);
      window.clearTimeout(failsafe);
      window.clearTimeout(exitTimer);
      window.removeEventListener(HERO_READY_EVENT, onHero);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  return (
    <div aria-hidden className="loader fixed inset-0 z-[70] bg-bg text-fg">
      <div className="container-page flex h-full flex-col justify-between py-6">
        <div className="flex items-center justify-between">
          <span className="text-[0.95rem]">
            <Wordmark />
          </span>
          <Label className="flex items-center gap-2">
            <span className="size-1.5 animate-pulse rounded-full bg-accent" />
            {label}
          </Label>
        </div>
        <div className="pb-4">
          <span ref={num} className="block font-display text-mega tabular-nums">
            000
          </span>
          <div className="relative mt-6 h-px bg-line">
            <span ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-accent-fg" />
          </div>
        </div>
      </div>
    </div>
  );
}
