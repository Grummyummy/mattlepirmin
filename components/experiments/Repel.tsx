"use client";

import { useEffect, useRef } from "react";

/**
 * Experiment 02 — each letter is a little spring. The pointer pushes letters away;
 * they overshoot slightly and settle back. Pure DOM transforms, no canvas.
 */
export function Repel({ word, className = "" }: { word: string; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const letters = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-letter]"));
    const state = letters.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0 }));
    const pointer = { x: 0, y: 0, active: false };
    let raf = 0;
    let visible = false;

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onLeave = () => (pointer.active = false);

    const tick = () => {
      const radius = Math.max(90, el.clientWidth * 0.14);
      letters.forEach((span, i) => {
        const s = state[i];
        let fx = 0;
        let fy = 0;
        if (pointer.active) {
          const r = span.getBoundingClientRect();
          const cx = r.left + r.width / 2 - s.x;
          const cy = r.top + r.height / 2 - s.y;
          const dx = cx + s.x - pointer.x;
          const dy = cy + s.y - pointer.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < radius) {
            const f = (1 - d / radius) ** 2 * 9;
            fx = (dx / d) * f;
            fy = (dy / d) * f;
          }
        }
        // spring back to origin + damping
        s.vx = (s.vx + fx - s.x * 0.08) * 0.82;
        s.vy = (s.vy + fy - s.y * 0.08) * 0.82;
        s.x += s.vx;
        s.y += s.vy;
        s.r = s.vx * 0.9;
        span.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${s.r.toFixed(2)}deg)`;
      });
      if (visible) raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerdown", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [word]);

  return (
    <div ref={root} className={`flex size-full touch-pan-y select-none items-center justify-center ${className}`}>
      {/* Decorative: the figcaption describes the experiment; the word itself carries no information. */}
      <p aria-hidden className="font-display text-[clamp(3.5rem,11vw,10rem)] font-medium uppercase leading-none tracking-[-0.06em]">
        {Array.from(word).map((ch, i) => (
          <span key={i} data-letter aria-hidden className="inline-block will-change-transform">
            {ch === " " ? " " : ch}
          </span>
        ))}
      </p>
    </div>
  );
}
