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
 *
 * Visual: a liquid chrome drop (SVG "goo" — circles blurred and re-thresholded, filled with a chrome
 * gradient) sits exactly where the hero sculpture will appear. Loose droplets orbit it and are pulled in
 * as loading progresses; a lime ring traces the progress; the counter's digits fill up like a glass.
 * On completion the drop swells and the screen opens from it as a circle — the sculpture takes its place.
 * Failsafes: 6 s here, and the head script removes the attribute after 9 s even if React never runs.
 */
export function Loader({ label }: { label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const nums = useRef<HTMLSpanElement[]>([]);
  const drops = useRef<SVGCircleElement[]>([]);
  const core = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (html.getAttribute("data-loading") !== "") return;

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
      html.setAttribute("data-loading", "done");
      getLenis()?.start();
      exitTimer = window.setTimeout(() => html.removeAttribute("data-loading"), 1300);
    };

    // Time-based easing (not per frame) — throttled/background tabs still finish promptly.
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(1, (now - last) / 1000);
      last = now;
      shown += (target - shown) * (1 - Math.exp(-dt * 9));
      if (target - shown < 0.003) shown = target;
      const text = String(Math.round(shown * 100)).padStart(3, "0");
      nums.current.forEach((n) => n.textContent !== text && (n.textContent = text));
      root.current?.style.setProperty("--p", shown.toFixed(4));

      // Droplets orbit the core; the orbit tightens with progress until they have all merged in.
      const t = now / 1000;
      drops.current.forEach((c, i) => {
        const speed = 0.5 + i * 0.17;
        const a = t * speed * (i % 2 ? -1 : 1) + i * 1.9;
        const orbit = (1 - shown) * (48 + i * 9) + Math.sin(t * 1.3 + i) * 4 * (1 - shown);
        c.setAttribute("cx", (100 + Math.cos(a) * orbit).toFixed(2));
        c.setAttribute("cy", (100 + Math.sin(a) * orbit * 0.85).toFixed(2));
      });
      core.current?.setAttribute("r", (34 + shown * 10 + Math.sin(t * 2.2) * 1.2).toFixed(2));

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

  const digits = "000";
  return (
    <div ref={root} aria-hidden className="loader fixed inset-0 z-[70] bg-bg text-fg">
      {/* The drop — positioned where the hero sculpture renders (see .loader-drop in globals.css) */}
      <div className="loader-drop absolute">
        <svg viewBox="0 0 200 200" className="size-full overflow-visible">
          <defs>
            <linearGradient id="loader-chrome" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f4f3ee" />
              <stop offset="0.22" stopColor="#8b8b87" />
              <stop offset="0.4" stopColor="#1b1b1a" />
              <stop offset="0.52" stopColor="#e9e8e2" />
              <stop offset="0.6" stopColor="#5d5d5a" />
              <stop offset="0.74" stopColor="#b8f34a" />
              <stop offset="0.78" stopColor="#2a2a28" />
              <stop offset="1" stopColor="#cfcfca" />
              <animateTransform attributeName="gradientTransform" type="rotate" from="0 0.5 0.5" to="360 0.5 0.5" dur="6s" repeatCount="indefinite" />
            </linearGradient>
            <filter id="loader-goo" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
              <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo" />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>
          <g filter="url(#loader-goo)" fill="url(#loader-chrome)">
            <circle ref={core} cx="100" cy="100" r="34" />
            {[13, 10, 15, 8, 11].map((r, i) => (
              <circle
                key={i}
                ref={(el) => {
                  if (el) drops.current[i] = el;
                }}
                cx="100"
                cy="100"
                r={r}
              />
            ))}
          </g>
          {/* Progress ring */}
          <circle cx="100" cy="100" r="74" fill="none" className="stroke-line" strokeWidth="0.6" />
          <circle
            cx="100"
            cy="100"
            r="74"
            fill="none"
            pathLength={1}
            className="loader-ring stroke-accent-fg"
            strokeWidth="1"
            strokeLinecap="round"
            transform="rotate(-90 100 100)"
          />
        </svg>
      </div>

      <div className="loader-ui container-page relative flex h-full flex-col justify-between py-6">
        <div className="flex items-center justify-between">
          <span className="text-[0.95rem]">
            <Wordmark />
          </span>
          <Label className="flex items-center gap-2">
            <span className="size-1.5 animate-pulse rounded-full bg-accent" />
            {label}
          </Label>
        </div>
        {/* Counter: outlined digits that fill up from the bottom */}
        <div className="relative pb-2 font-display text-mega tabular-nums leading-none">
          <span
            ref={(el) => {
              if (el) nums.current[0] = el;
            }}
            className="block text-transparent [-webkit-text-stroke:1px_var(--fg)]"
          >
            {digits}
          </span>
          <span
            ref={(el) => {
              if (el) nums.current[1] = el;
            }}
            className="loader-fill absolute inset-x-0 top-0 block"
          >
            {digits}
          </span>
        </div>
      </div>
    </div>
  );
}
