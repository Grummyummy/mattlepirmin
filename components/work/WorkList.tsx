"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Media } from "@/content/projects";
import { Label } from "@/components/ui/Label";
import { MediaFrame } from "./MediaFrame";

export type WorkItem = {
  slug: string;
  href: string;
  index: string;
  title: string;
  category: string;
  year: string | null;
  summary: string | null;
  placeholder: boolean;
  cover: Media;
};

type Props = {
  items: WorkItem[];
  locale: Locale;
  labels: { view: string; expand: string; descPlaceholder: string; placeholder: string; mediaPlaceholder: string };
};

const noop = () => () => {};

/**
 * Typographic project index — large titles on hairlines.
 * Mouse: hovering a row dims the others and a preview of the cover follows the cursor (lerped).
 * Touch: each row is a disclosure button; tapping reveals cover, description and the link.
 * Both variants are in the markup; CSS (pointer-fine) shows the right one, so there is no layout flash.
 */
export function WorkList({ items, locale, labels }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const [hovering, setHovering] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const preview = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  // Preview follows the pointer with a little inertia
  useEffect(() => {
    const el = preview.current;
    const ol = list.current;
    if (!el || !ol) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ease = reduce ? 1 : 0.13;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const apply = () => (el.style.transform = `translate3d(${x}px, ${y}px, 0)`);
    const tick = () => {
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      apply();
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(tick) : 0;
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
      <ol ref={list} className="group/list border-t hairline">
        {items.map((item, i) => {
          const isOpen = open === i;
          const panelId = `work-panel-${item.slug}`;
          return (
            <li
              key={item.slug}
              className="border-b hairline transition-opacity duration-(--duration-base) pointer-fine:group-hover/list:opacity-30 pointer-fine:hover:opacity-100!"
            >
              {/* Mouse / trackpad: the whole row is the link */}
              <Link
                href={item.href}
                data-cursor="view"
                aria-label={`${item.title} — ${labels.view}`}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="group/row hidden grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-x-4 py-5 outline-offset-[-2px] pointer-fine:grid md:grid-cols-[4rem_minmax(0,1fr)_12rem_2rem] md:gap-x-6 md:py-6 lg:grid-cols-[4rem_minmax(0,1fr)_15rem_4rem_2rem]"
              >
                <Label tone="accent">{item.index}</Label>
                <span className="font-display text-[clamp(2.2rem,6.2vw,6rem)] font-medium leading-[0.95] tracking-[-0.045em] transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-hover/row:translate-x-4 group-focus-visible/row:translate-x-4">
                  {item.title}
                </span>
                <span className="hidden md:block">
                  <Label as="span" className="block text-fg">{item.category}</Label>
                  <span className="mt-1 block text-sm text-muted">{item.summary ?? `— ${labels.descPlaceholder}`}</span>
                </span>
                <Label className="hidden lg:block">{item.year ?? "—"}</Label>
                <span
                  aria-hidden
                  className="justify-self-end font-mono text-xl transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-hover/row:rotate-45 group-focus-visible/row:rotate-45"
                >
                  ↗
                </span>
              </Link>

              {/* Touch: tap to reveal */}
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="grid w-full grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-3 py-5 text-left pointer-fine:hidden"
              >
                <Label tone="accent">{item.index}</Label>
                <span className="font-display text-[clamp(2rem,9vw,3.75rem)] font-medium leading-[0.95] tracking-[-0.045em]">
                  {item.title}
                </span>
                <span aria-hidden className="relative block size-4">
                  <span className="absolute left-0 top-1/2 h-px w-full bg-fg" />
                  <span
                    className={`absolute left-0 top-1/2 h-px w-full bg-fg transition-transform duration-(--duration-base) ease-(--ease-out-expo) ${isOpen ? "" : "rotate-90"}`}
                  />
                </span>
                <span className="sr-only">{labels.expand}</span>
              </button>
              <div
                id={panelId}
                inert={!isOpen}
                className={`grid transition-[grid-template-rows] duration-(--duration-slow) ease-(--ease-out-expo) pointer-fine:hidden ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <div className="overflow-hidden">
                  <div className="grid gap-4 pb-6 pl-[calc(2.5rem+0.75rem)]">
                    <MediaFrame media={item.cover} locale={locale} placeholderLabel={labels.mediaPlaceholder} sizes="90vw" />
                    <Label>
                      {item.category}
                      {item.year ? ` — ${item.year}` : ""}
                      {item.placeholder ? ` · ${labels.placeholder}` : ""}
                    </Label>
                    <p className="text-muted">{item.summary ?? `— ${labels.descPlaceholder}`}</p>
                    <Link href={item.href} className="label inline-flex items-center gap-2 text-fg">
                      {labels.view} <span aria-hidden>→</span>
                    </Link>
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
                className="work-preview relative ml-28 w-[clamp(15rem,24vw,24rem)] -translate-y-1/2"
                data-visible={hovering && active !== null}
              >
                {items.map((item, i) => (
                  <div
                    key={item.slug}
                    className="work-preview-item absolute left-0 top-1/2 w-full -translate-y-1/2 overflow-hidden"
                    data-active={active === i}
                  >
                    <MediaFrame media={item.cover} locale={locale} placeholderLabel={labels.mediaPlaceholder} index={item.index} sizes="24vw" />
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
