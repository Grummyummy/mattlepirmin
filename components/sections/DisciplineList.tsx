"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/lib/i18n/config";
import { disciplineMedia, disciplineTones } from "@/content/disciplines";
import type { Media } from "@/content/projects";
import { Label } from "@/components/ui/Label";
import { MediaFrame } from "@/components/work/MediaFrame";

type Props = {
  items: string[];
  locale: Locale;
  labels: { placeholder: string; showPreview: string; previewPlaceholder: string };
};

const noop = () => () => {};
const pad = (n: number) => String(n).padStart(2, "0");
const mediaFor = (i: number): Media =>
  disciplineMedia[i] ?? { kind: "placeholder", ratio: "4/5", tone: disciplineTones[i % disciplineTones.length] };

/**
 * Disciplines index with the same interaction language as Selected Work:
 *  · mouse: the hovered discipline stays bright, the rest dim; an image floats beside the cursor (lerped)
 *    and wipes between disciplines.
 *  · touch: each row is a disclosure — tap to show a static preview inline.
 * Images come from content/disciplines.ts — placeholders are always labelled.
 */
export function DisciplineList({ items, locale, labels }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const [hovering, setHovering] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const preview = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    const el = preview.current;
    const ol = list.current;
    if (!el || !ol) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ease = reduce ? 1 : 0.12;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, tilt = 0;
    const apply = () => (el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${tilt.toFixed(2)}deg)`);
    const tick = () => {
      const dx = tx - x;
      x += dx * ease;
      y += (ty - y) * ease;
      // A slight lean in the direction of travel — the card feels carried, not pinned
      tilt += (Math.max(-6, Math.min(6, dx * 0.04)) - tilt) * 0.15;
      apply();
      raf = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tilt) > 0.2 ? requestAnimationFrame(tick) : 0;
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = tx = e.clientX;
      y = ty = e.clientY;
      apply();
      setHovering(true);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      setHovering(false);
      setActive(null);
    };
    ol.addEventListener("pointerenter", onEnter);
    ol.addEventListener("pointermove", onMove);
    ol.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      ol.removeEventListener("pointerenter", onEnter);
      ol.removeEventListener("pointermove", onMove);
      ol.removeEventListener("pointerleave", onLeave);
    };
  }, [mounted]);

  return (
    <>
      <ol ref={list} className="group/list mt-4 border-t hairline lg:columns-2 lg:gap-x-(--spacing-gutter)">
        {items.map((d, i) => {
          const isOpen = open === i;
          const panelId = `discipline-panel-${i}`;
          const placeholder = !disciplineMedia[i];
          return (
            <li
              key={d}
              className="break-inside-avoid border-b hairline transition-opacity duration-(--duration-base) pointer-fine:group-hover/list:opacity-30 pointer-fine:hover:opacity-100!"
            >
              {/* Mouse: hover row */}
              <div
                onPointerEnter={() => setActive(i)}
                className="group/row hidden items-baseline gap-5 py-3 pointer-fine:flex"
              >
                <Label className="w-6 transition-colors duration-(--duration-base) group-hover/row:text-accent-fg">{pad(i + 1)}</Label>
                <span className="font-display text-xl transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-hover/row:translate-x-3">
                  {d}
                </span>
              </div>

              {/* Touch: tap to reveal a static preview */}
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-baseline gap-5 py-3 text-left pointer-fine:hidden"
              >
                <Label className={`w-6 ${isOpen ? "text-accent-fg" : ""}`}>{pad(i + 1)}</Label>
                <span className="flex-1 font-display text-xl">{d}</span>
                <span aria-hidden className="relative block size-3 self-center">
                  <span className="absolute left-0 top-1/2 h-px w-full bg-fg" />
                  <span
                    className={`absolute left-0 top-1/2 h-px w-full bg-fg transition-transform duration-(--duration-base) ease-(--ease-out-expo) ${isOpen ? "" : "rotate-90"}`}
                  />
                </span>
                <span className="sr-only">{labels.showPreview}</span>
              </button>
              <div
                id={panelId}
                inert={!isOpen}
                className={`grid transition-[grid-template-rows] duration-(--duration-slow) ease-(--ease-out-expo) pointer-fine:hidden ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <div className="overflow-hidden">
                  <div className="grid max-w-[16rem] gap-3 pb-5 pl-11">
                    <MediaFrame media={mediaFor(i)} locale={locale} placeholderLabel={labels.placeholder} sizes="16rem" />
                    {placeholder ? <Label>{labels.previewPlaceholder}</Label> : null}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Floating preview — portalled to <body> so no transformed ancestor breaks `position: fixed` */}
      {mounted
        ? createPortal(
            <div ref={preview} aria-hidden className="pointer-events-none fixed left-0 top-0 z-30 hidden pointer-fine:block">
              <div
                className="work-preview relative ml-16 w-[clamp(11rem,16vw,16rem)] -translate-y-1/2"
                data-visible={hovering && active !== null}
              >
                {items.map((d, i) => (
                  <div
                    key={d}
                    className="work-preview-item absolute left-0 top-1/2 w-full -translate-y-1/2 overflow-hidden"
                    data-active={active === i}
                  >
                    <MediaFrame media={mediaFor(i)} locale={locale} placeholderLabel={labels.placeholder} index={pad(i + 1)} sizes="16vw" />
                  </div>
                ))}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
