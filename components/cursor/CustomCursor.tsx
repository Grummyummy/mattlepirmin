"use client";

import { useEffect, useRef } from "react";
import { heroInput } from "@/components/hero/scene/input";

/**
 * CURSOR
 * A precise dot + a trailing ring. One rAF loop, transforms only, zero React re-renders.
 *
 * States (resolved from the hovered element):
 *   default    dot + ring
 *   link       <a>, <button>, [data-cursor="link"]       → ring opens up, dot shrinks
 *   magnetic   [data-cursor="magnetic"]                   → ring dissolves into the element, dot turns lime, element leans toward the pointer
 *   view       [data-cursor="view"]                       → large lime disc with label
 *   discover   [data-cursor="discover"]                   → large outlined disc with label
 *   open       [data-cursor="open"] (menu entries)        → large solid disc with label
 *   explore    over the 3D sculpture (raycast)            → large disc with label
 *   native     inputs, [data-cursor="native"]             → custom cursor steps aside
 * Labels come from data-cursor-label (localised) or the `labels` prop.
 * Colour follows the surface under the pointer: its --fg/--bg tokens (active theme or an inverse section).
 *
 * Enabled only for fine, hovering pointers. Touch devices and coarse pointers keep the native cursor.
 */

type Labels = { view: string; explore: string; discover: string; open: string };
type State = "default" | "link" | "magnetic" | "view" | "discover" | "explore" | "open" | "native" | "hidden";

const MAGNET_STRENGTH = 0.32;
const MAGNET_MAX = 14;

export function CustomCursor({ labels }: { labels: Labels }) {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches || !root.current || !dot.current || !ring.current || !label.current) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rootEl = root.current;
    const dotEl = dot.current;
    const ringEl = ring.current;
    const labelEl = label.current;
    const html = document.documentElement;
    html.classList.add("has-custom-cursor");

    // Positions
    const mouse = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let visible = false;
    let state: State = "default";
    let hoverTarget: Element | null = null;
    let magnet: HTMLElement | null = null;
    /** Current (smoothed) offset of every element that is or was magnetised — lets them glide back on release. */
    const offsets = new Map<HTMLElement, { x: number; y: number }>();
    let raf = 0;

    const setState = (next: State, text = "") => {
      if (next !== state) {
        state = next;
        rootEl.dataset.state = next;
      }
      if (labelEl.textContent !== text) labelEl.textContent = text;
    };

    const releaseMagnet = () => {
      magnet = null;
    };

    /** Resolve the state from what is under the pointer. Runs on pointerover (cheap), not every frame. */
    const resolve = (target: Element | null) => {
      hoverTarget = target;
      if (!target) return;
      // Read the surface tokens where the pointer is — follows theme switches and inverse sections.
      const cs = getComputedStyle(target);
      rootEl.style.setProperty("--c-fg", cs.getPropertyValue("--fg"));
      rootEl.style.setProperty("--c-bg", cs.getPropertyValue("--bg"));

      if (target.closest("input, textarea, select, [contenteditable='true'], [data-cursor='native']")) {
        releaseMagnet();
        return setState("native");
      }
      const tagged = target.closest<HTMLElement>("[data-cursor]");
      const kind = tagged?.dataset.cursor;
      const text = tagged?.dataset.cursorLabel;

      if (kind === "view") { releaseMagnet(); return setState("view", text ?? labels.view); }
      if (kind === "discover") { releaseMagnet(); return setState("discover", text ?? labels.discover); }
      if (kind === "open") { releaseMagnet(); return setState("open", text ?? labels.open); }
      if (kind === "magnetic" && tagged) {
        if (magnet !== tagged) releaseMagnet();
        magnet = reduced ? null : tagged;
        return setState("magnetic");
      }
      releaseMagnet();
      if (kind === "link" || target.closest("a, button, [role='button'], label, summary")) return setState("link");
      return setState("default");
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!visible) {
        visible = true;
        ringPos.x = mouse.x;
        ringPos.y = mouse.y;
        rootEl.dataset.visible = "true";
      }
    };
    const onOver = (e: PointerEvent) => resolve(e.target as Element);
    const onLeaveWindow = (e: PointerEvent) => {
      if (e.relatedTarget) return;
      visible = false;
      rootEl.dataset.visible = "false";
      releaseMagnet();
    };
    const onDown = () => {
      rootEl.dataset.pressed = "true";
    };
    const onUp = () => {
      rootEl.dataset.pressed = "false";
      // Click ripple: restart the CSS animation
      rootEl.classList.remove("cursor-click");
      void rootEl.offsetWidth;
      rootEl.classList.add("cursor-click");
    };
    // Content can move under a still pointer (scrolling) — re-resolve what is underneath.
    const onScroll = () => {
      if (!visible) return;
      const el = document.elementFromPoint(mouse.x, mouse.y);
      if (el !== hoverTarget) resolve(el);
    };

    const lerp = reduced ? 1 : 0.2;

    const tick = () => {
      // The sculpture is a canvas, so its hover comes from the raycast flag, not the DOM.
      const overSculpture = heroInput.hovering && state !== "native" && hoverTarget?.closest("#hero") && !hoverTarget.closest("a, button");
      if (overSculpture && state !== "explore") setState("explore", labels.explore);
      else if (!overSculpture && state === "explore") resolve(hoverTarget);


      if (magnet && !offsets.has(magnet)) offsets.set(magnet, { x: 0, y: 0 });
      for (const [el, o] of offsets) {
        // Measure without our own offset so the pull is computed from the element's resting place.
        const r = el.getBoundingClientRect();
        const cx = r.left - o.x + r.width / 2;
        const cy = r.top - o.y + r.height / 2;
        const dx = mouse.x - cx;
        const dy = mouse.y - cy;
        const isActive = el === magnet;
        // Element leans toward the pointer while active, glides home after.
        const targetX = isActive ? Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, dx * MAGNET_STRENGTH)) : 0;
        const targetY = isActive ? Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, dy * MAGNET_STRENGTH)) : 0;
        o.x += (targetX - o.x) * 0.2;
        o.y += (targetY - o.y) * 0.2;
        if (!isActive && Math.abs(o.x) < 0.05 && Math.abs(o.y) < 0.05) {
          el.style.translate = "";
          offsets.delete(el);
          continue;
        }
        el.style.translate = `${o.x.toFixed(2)}px ${o.y.toFixed(2)}px`;
      }

      ringPos.x += (mouse.x - ringPos.x) * lerp;
      ringPos.y += (mouse.y - ringPos.y) * lerp;

      dotEl.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      ringEl.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;

      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onLeaveWindow, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      releaseMagnet();
      offsets.forEach((_, el) => (el.style.translate = ""));
      offsets.clear();
      html.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onLeaveWindow);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
    };
  }, [labels]);

  return (
    <div
      ref={root}
      aria-hidden
      data-state="default"
      data-visible="false"
      data-pressed="false"
      className="cursor pointer-events-none fixed inset-0 z-[200] hidden [@media(hover:hover)_and_(pointer:fine)]:block"
    >
      <div ref={ring} className="cursor-ring">
        <div className="cursor-ring-shape" />
        <span ref={label} className="cursor-label" />
      </div>
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
