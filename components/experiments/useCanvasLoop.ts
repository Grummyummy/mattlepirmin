"use client";

import { useEffect, useRef } from "react";

export type LoopApi = {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  dpr: number;
  /** Pointer in CSS px relative to the canvas; `active` false when outside. */
  pointer: { x: number; y: number; active: boolean };
};

type Setup = (api: LoopApi) => {
  frame: (api: LoopApi, t: number, dt: number) => void;
  resize?: (api: LoopApi) => void;
};

/**
 * Shared harness for the canvas experiments:
 * DPR-aware sizing, pointer tracking (mouse + touch), runs only while on screen,
 * and renders a single still frame under prefers-reduced-motion.
 */
export function useCanvasLoop(setup: Setup) {
  const ref = useRef<HTMLCanvasElement>(null);
  const setupRef = useRef(setup);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const api: LoopApi = { ctx, width: 0, height: 0, dpr: 1, pointer: { x: 0, y: 0, active: false } };

    const size = () => {
      const r = canvas.getBoundingClientRect();
      api.dpr = Math.min(window.devicePixelRatio || 1, 2);
      api.width = r.width;
      api.height = r.height;
      canvas.width = Math.round(r.width * api.dpr);
      canvas.height = Math.round(r.height * api.dpr);
      ctx.setTransform(api.dpr, 0, 0, api.dpr, 0, 0);
    };
    size();
    const program = setupRef.current(api);

    let raf = 0;
    let running = false;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      program.frame(api, now / 1000, dt);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduced) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    // Reduced motion: one representative still frame.
    if (reduced) program.frame(api, 12, 0);

    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "80px" });
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      size();
      program.resize?.(api);
      if (reduced) program.frame(api, 12, 0);
    });
    ro.observe(canvas);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      api.pointer.x = e.clientX - r.left;
      api.pointer.y = e.clientY - r.top;
      api.pointer.active = true;
    };
    const onLeave = () => (api.pointer.active = false);
    canvas.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerdown", onMove, { passive: true });
    canvas.addEventListener("pointerleave", onLeave, { passive: true });
    canvas.addEventListener("pointercancel", onLeave, { passive: true });

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointercancel", onLeave);
    };
  }, []);

  return ref;
}
