"use client";

import { useEffect } from "react";

// Pin only where the whole frame fits: wide enough and tall enough (landscape phones scroll natively).
const PIN_QUERY = "(min-width: 48rem) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)";

/**
 * Drives the horizontal journey. Renders nothing; works on the server-rendered markup of its parent section.
 *  · pinned (desktop, motion OK): sets the section height so the sticky frame stays for exactly the
 *    track's overflow, then maps vertical scroll 1:1 to a horizontal translate.
 *  · native (mobile / reduced motion): reads the track's own horizontal scroll.
 * In both modes it writes --jp (0…1) for the progress bar, --a (0…1) per milestone for its entrance,
 * data-active for the node, and the "01 / 03" counter.
 */
export function JourneyTrack() {
  useEffect(() => {
    const section = document.getElementById("journey");
    const frame = section?.querySelector<HTMLElement>(".journey-frame");
    const track = section?.querySelector<HTMLElement>(".journey-track");
    const inner = track?.querySelector<HTMLElement>(".journey-inner");
    if (!section || !frame || !track || !inner) return;
    const items = Array.from(section.querySelectorAll<HTMLElement>("[data-journey-item]"));
    const count = section.querySelector<HTMLElement>("[data-journey-count]");
    const mq = window.matchMedia(PIN_QUERY);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let pinned = false;
    let dist = 0;
    let raf = 0;
    let lastActive = -1;

    const measure = () => {
      pinned = mq.matches;
      section.dataset.mode = pinned ? "pinned" : "native";
      inner.style.transform = "";
      dist = Math.max(0, inner.offsetWidth - track.clientWidth);
      if (pinned) {
        track.scrollLeft = 0;
        frame.scrollLeft = 0;
        track.removeAttribute("tabindex"); // nothing to scroll by keyboard here — the page scroll drives it
        section.style.height = `${frame.offsetHeight + dist}px`;
      } else {
        track.setAttribute("tabindex", "0");
        section.style.height = "";
      }
      update();
    };

    const update = () => {
      raf = 0;
      let p: number;
      if (pinned) {
        const top = section.getBoundingClientRect().top;
        p = dist ? Math.min(1, Math.max(0, -top / dist)) : 1;
        inner.style.transform = `translate3d(${(-p * dist).toFixed(1)}px, 0, 0)`;
      } else {
        p = dist ? Math.min(1, Math.max(0, track.scrollLeft / dist)) : 1;
      }
      frame.style.setProperty("--jp", p.toFixed(4));

      // Milestones arrive as they cross into the right half of the screen.
      const vw = window.innerWidth;
      let active = 0;
      items.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const a = reduced.matches ? 1 : Math.min(1, Math.max(0, (vw * 1.02 - r.left) / (vw * 0.45)));
        el.style.setProperty("--a", a.toFixed(3));
        const on = r.left < vw * 0.62 || p > 0.995;
        el.toggleAttribute("data-active", on);
        if (on) active = i;
      });
      if (count && active !== lastActive) {
        lastActive = active;
        count.textContent = String(active + 1).padStart(2, "0");
      }
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(frame);
    ro.observe(inner);
    document.fonts?.ready.then(measure).catch(() => {});
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", measure);
    track.addEventListener("scroll", request, { passive: true });
    mq.addEventListener("change", measure);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", measure);
      track.removeEventListener("scroll", request);
      mq.removeEventListener("change", measure);
      section.style.height = "";
      inner.style.transform = "";
      delete section.dataset.mode;
    };
  }, []);

  return null;
}
