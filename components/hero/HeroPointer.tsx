"use client";

import { useEffect } from "react";
import { CHROME_EGG_EVENT } from "./scene/input";

/**
 * The DOM half of the hero's interactivity. Renders nothing; drives what the server rendered:
 *  · letters of the name lift and lean away from the cursor, like a liquid surface (spring physics)
 *  · the lime full stop is magnetic
 *  · --mx / --my on the section feed CSS parallax layers (light pool, copy)
 *  · when the chrome easter egg fires, the letters jump in a wave and the dot pops
 * Everything is transform/translate only — no layout — and stops when at rest.
 */
export function HeroPointer() {
  useEffect(() => {
    const section = document.getElementById("hero");
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const chars = Array.from(section.querySelectorAll<HTMLElement>("[data-hero-char]"));
    const dot = section.querySelector<HTMLElement>("[data-hero-dot]");

    type Body = { el: HTMLElement; cx: number; cy: number; size: number; y: number; vy: number; sk: number; vsk: number; kick: number };
    const bodies: Body[] = chars.map((el) => ({ el, cx: 0, cy: 0, size: 1, y: 0, vy: 0, sk: 0, vsk: 0, kick: 0 }));
    const dotState = { x: 0, y: 0, cx: 0, cy: 0 };

    // Resting centres, relative to the section — measured without our own transforms.
    const measure = () => {
      const base = section.getBoundingClientRect();
      for (const b of bodies) {
        const prev = b.el.style.transform;
        b.el.style.transform = "";
        const r = b.el.getBoundingClientRect();
        b.el.style.transform = prev;
        b.cx = r.left - base.left + r.width / 2;
        b.cy = r.top - base.top + r.height / 2;
        b.size = r.height;
      }
      if (dot) {
        const prev = dot.style.translate;
        dot.style.translate = "";
        const r = dot.getBoundingClientRect();
        dot.style.translate = prev;
        dotState.cx = r.left - base.left + r.width / 2;
        dotState.cy = r.top - base.top + r.height / 2;
      }
    };

    const pointer = { x: -1e4, y: -1e4, in: false };
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const f = dt * 60; // frame-rate independence for the spring constants
      let moving = false;

      // Parallax variables (lerped)
      mouse.x += (mouse.tx - mouse.x) * Math.min(1, 0.08 * f);
      mouse.y += (mouse.ty - mouse.y) * Math.min(1, 0.08 * f);
      section.style.setProperty("--mx", mouse.x.toFixed(4));
      section.style.setProperty("--my", mouse.y.toFixed(4));
      if (Math.abs(mouse.tx - mouse.x) > 0.001 || Math.abs(mouse.ty - mouse.y) > 0.001) moving = true;

      for (const b of bodies) {
        let ty = 0;
        let tsk = 0;
        if (pointer.in) {
          const dx = pointer.x - b.cx;
          const dy = pointer.y - b.cy;
          const radius = b.size * 0.75;
          const d = Math.hypot(dx, dy);
          if (d < radius) {
            const k = (1 - d / radius) ** 2;
            ty = -k * b.size * 0.09; // lift
            tsk = -Math.sign(dx) * k * 9 * Math.min(1, Math.abs(dx) / (b.size * 0.2)); // lean away
          }
        }
        // Damped springs
        b.vy += ((ty - b.y) * 0.12 + b.kick) * f;
        b.kick = 0;
        b.vy *= Math.pow(0.78, f);
        b.y += b.vy * f;
        b.vsk += (tsk - b.sk) * 0.12 * f;
        b.vsk *= Math.pow(0.75, f);
        b.sk += b.vsk * f;
        if (Math.abs(b.y) > 0.05 || Math.abs(b.vy) > 0.05 || Math.abs(b.sk) > 0.05 || Math.abs(b.vsk) > 0.05) {
          moving = true;
          b.el.style.transform = `translate3d(0, ${b.y.toFixed(2)}px, 0) skewX(${b.sk.toFixed(2)}deg)`;
        } else if (b.el.style.transform) {
          b.y = b.vy = b.sk = b.vsk = 0;
          b.el.style.transform = "";
        }
      }

      if (dot) {
        let tx = 0;
        let ty = 0;
        if (pointer.in) {
          const dx = pointer.x - dotState.cx;
          const dy = pointer.y - dotState.cy;
          const reach = (bodies[0]?.size ?? 100) * 1.1;
          if (Math.hypot(dx, dy) < reach) {
            tx = dx * 0.35;
            ty = dy * 0.35;
          }
        }
        dotState.x += (tx - dotState.x) * Math.min(1, 0.15 * f);
        dotState.y += (ty - dotState.y) * Math.min(1, 0.15 * f);
        if (Math.abs(tx - dotState.x) > 0.05 || Math.abs(ty - dotState.y) > 0.05) moving = true;
        dot.style.translate = Math.abs(dotState.x) < 0.05 && Math.abs(dotState.y) < 0.05 ? "" : `${dotState.x.toFixed(2)}px ${dotState.y.toFixed(2)}px`;
      }

      if (moving) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = section.getBoundingClientRect();
      if (!pointer.in) measure(); // cheap, and catches any shift since the last measure
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.in = pointer.y >= 0 && pointer.y <= r.height;
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
      wake();
    };
    const onLeave = () => {
      pointer.in = false;
      mouse.tx = mouse.ty = 0;
      wake();
    };

    // Easter egg: a startled wave through the name, the dot pops.
    const onEgg = () => {
      bodies.forEach((b, i) => {
        window.setTimeout(() => {
          b.kick = -b.size * 0.022;
          wake();
        }, 40 * i);
      });
      if (dot) {
        dot.classList.remove("hero-dot-pop");
        void dot.offsetWidth;
        dot.classList.add("hero-dot-pop");
      }
    };

    measure();
    // Re-measure after fonts swap in and the entrance animation lands.
    document.fonts?.ready.then(measure).catch(() => {});
    const settle = window.setTimeout(measure, 1800);
    const ro = new ResizeObserver(measure);
    ro.observe(section);

    if (fine) {
      section.addEventListener("pointermove", onMove, { passive: true });
      section.addEventListener("pointerleave", onLeave, { passive: true });
    }
    window.addEventListener(CHROME_EGG_EVENT, onEgg);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      ro.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      window.removeEventListener(CHROME_EGG_EVENT, onEgg);
      for (const b of bodies) b.el.style.transform = "";
      if (dot) dot.style.translate = "";
      section.style.removeProperty("--mx");
      section.style.removeProperty("--my");
    };
  }, []);

  return null;
}
