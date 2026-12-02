"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";

type Props = {
  children: ReactNode;
  /** Small sticker that peeks out on hover, e.g. "Hallo!" */
  hello: string;
};

/**
 * Portrait with a playful, liquid response:
 *  · moving the cursor across it ripples the image like water (SVG displacement, strength = pointer speed),
 *  · the frame tilts toward the cursor in 3D while the image drifts the other way (depth),
 *  · a lime outline "echo" sits behind and lags, a soft light follows the cursor,
 *  · a little "Hello!" sticker peeks out from behind the corner.
 * A click / tap splashes. Calm when still — the face is never hard to recognise.
 * Works on any child (placeholder now, real photo later). Reduced motion: static.
 */
export function Portrait({ children, hello }: Props) {
  const filterId = `liquid-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const echo = useRef<HTMLSpanElement>(null);
  const disp = useRef<SVGFEDisplacementMapElement>(null);
  const turb = useRef<SVGFETurbulenceElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !card.current || !image.current || !echo.current || !disp.current || !turb.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cardEl = card.current;
    const imgEl = image.current;
    const echoEl = echo.current;
    const dispEl = disp.current;
    const turbEl = turb.current;

    const s = { nx: 0, ny: 0, tx: 0, ty: 0, wobble: 0, target: 0, lastX: 0, lastY: 0, lastT: 0, t: 0, inside: false };
    let raf = 0;

    const tick = (now: number) => {
      raf = 0;
      s.t = now / 1000;
      s.nx += (s.tx - s.nx) * 0.1;
      s.ny += (s.ty - s.ny) * 0.1;
      s.wobble += (s.target - s.wobble) * 0.12;
      s.target *= 0.9; // the liquid settles when the pointer rests

      cardEl.style.transform = `rotateY(${(s.nx * 7).toFixed(2)}deg) rotateX(${(-s.ny * 6).toFixed(2)}deg)`;
      imgEl.style.translate = `${(-s.nx * 10).toFixed(2)}px ${(-s.ny * 10).toFixed(2)}px`;
      echoEl.style.translate = `${(14 - s.nx * 22).toFixed(2)}px ${(14 - s.ny * 22).toFixed(2)}px`;
      el.style.setProperty("--gx", `${((s.nx + 1) * 50).toFixed(1)}%`);
      el.style.setProperty("--gy", `${((s.ny + 1) * 50).toFixed(1)}%`);

      const w = s.wobble;
      dispEl.setAttribute("scale", w.toFixed(2));
      // Slowly flowing water while it moves
      turbEl.setAttribute("baseFrequency", `${(0.011 + Math.sin(s.t * 0.9) * 0.002).toFixed(4)} ${(0.016 + Math.cos(s.t * 0.7) * 0.003).toFixed(4)}`);
      imgEl.style.filter = w > 0.4 ? `url(#${filterId})` : "";

      const moving =
        Math.abs(s.tx - s.nx) > 0.002 || Math.abs(s.ty - s.ny) > 0.002 || w > 0.05 || s.target > 0.05;
      if (moving) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      s.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      s.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      const dt = Math.max(1, e.timeStamp - s.lastT);
      const speed = Math.hypot(e.clientX - s.lastX, e.clientY - s.lastY) / dt; // px per ms
      s.lastX = e.clientX;
      s.lastY = e.clientY;
      s.lastT = e.timeStamp;
      if (s.inside) s.target = Math.min(38, Math.max(s.target, speed * 22));
      s.inside = true;
      wake();
    };
    const onLeave = () => {
      s.inside = false;
      s.tx = s.ty = 0;
      wake();
    };
    const onDown = () => {
      s.target = 60; // splash
      wake();
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });
    el.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
    };
  }, [filterId]);

  return (
    <div ref={root} className="portrait group/portrait relative [perspective:1000px]" data-cursor="discover">
      <svg aria-hidden width="0" height="0" className="absolute">
        <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence ref={turb} type="fractalNoise" baseFrequency="0.011 0.016" numOctaves={2} seed={7} result="noise" />
          <feDisplacementMap ref={disp} in="SourceGraphic" in2="noise" scale={0} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <div ref={card} className="relative">
        {/* Echo frame behind — lags behind the tilt for depth */}
        <span ref={echo} aria-hidden className="portrait-echo absolute inset-0 border border-accent-fg" />

        {/* The clip reveal sits on the image only, so the echo and sticker can reach outside the frame */}
        <Reveal variant="clip" className="relative overflow-hidden">
          <div ref={image} className="scale-[1.06]">
            {children}
          </div>
          {/* Light that follows the cursor */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-(--duration-base) [background:radial-gradient(circle_at_var(--gx,50%)_var(--gy,50%),rgb(255_255_255/0.55),transparent_45%)] group-hover/portrait:opacity-100"
          />
        </Reveal>

        {/* Sticker peeking out from behind the corner */}
        <span
          aria-hidden
          className="portrait-hello label absolute -right-3 -top-3 z-10 rounded-full bg-accent px-3 py-2 text-on-accent"
        >
          ✳ {hello}
        </span>
      </div>
    </div>
  );
}
