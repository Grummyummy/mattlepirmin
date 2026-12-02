"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type RefObject } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { sections, site } from "@/content/site";
import { getLenis, scrollToHash } from "@/components/motion/MotionProvider";
import { Label } from "@/components/ui/Label";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { LanguageSwitcher } from "./LanguageSwitcher";

type Props = {
  locale: Locale;
  open: boolean;
  onClose: () => void;
  toggleRef: RefObject<HTMLButtonElement | null>;
  t: Pick<Dictionary, "nav" | "menu" | "theme" | "a11y">;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Full-screen menu as an editorial index: big typographic rows on hairlines.
 * Hover/focus fills a row completely (the fill rises from the baseline) and turns its arrow —
 * the same visual language as the project list, but bolder.
 * Accessible: dialog semantics, focus trap, Escape, focus returns to the toggle, inert when closed.
 */
export function MenuOverlay({ locale, open, onClose, toggleRef, t }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const [active, setActive] = useState<string>("top");

  // Which section is on screen — marks "you are here" in the index
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  // Scroll lock, focus management, keyboard
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    getLenis()?.stop();
    root.style.overflow = "hidden";
    const first = panel.current?.querySelector<HTMLElement>("[data-menu-link]");
    const focusTimer = window.setTimeout(() => first?.focus({ preventScroll: true }), 80);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const focusables = [toggleRef.current, ...panel.current.querySelectorAll<HTMLElement>("a, button")].filter(Boolean) as HTMLElement[];
        const i = focusables.indexOf(document.activeElement as HTMLElement);
        const next = e.shiftKey ? (i <= 0 ? focusables.length - 1 : i - 1) : (i + 1) % focusables.length;
        e.preventDefault();
        focusables[next].focus();
      }
    };
    window.addEventListener("keydown", onKey);
    const toggle = toggleRef.current;
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      root.style.overflow = "";
      getLenis()?.start();
      toggle?.focus({ preventScroll: true });
    };
  }, [open, onClose, toggleRef]);

  const go = (e: MouseEvent<HTMLAnchorElement>, hash: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const samePage = pathname === `/${locale}`;
    onClose();
    if (!samePage) return; // Next <Link> navigates to /{locale}#hash
    e.preventDefault();
    // Wait until the scroll lock is released, then glide.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        scrollToHash(`#${hash}`);
        history.pushState(null, "", hash === "top" ? `/${locale}` : `#${hash}`);
      }),
    );
  };

  return (
    <div
      id="site-menu"
      ref={panel}
      data-menu
      data-open={open}
      role="dialog"
      aria-modal="true"
      aria-label={t.a11y.mainNavigation}
      inert={!open}
      data-lenis-prevent
      className="menu-panel fixed inset-0 z-40 overflow-y-auto bg-bg"
    >
      <div className="container-page flex min-h-full flex-col pb-6 pt-[calc(var(--spacing-nav)+3vh)]">
        <div className="menu-meta flex items-center gap-4 border-b hairline pb-3">
          <Label tone="accent">{t.menu.index}</Label>
          <Label className="ml-auto">
            {pad(sections.length)} {t.menu.sections}
          </Label>
        </div>

        <nav aria-label={t.a11y.mainNavigation} className="my-auto py-6">
          <ol>
            {sections.map((s, i) => {
              const isHere = active === s.id && pathname === `/${locale}`;
              return (
                <li key={s.id} className="border-b hairline">
                  <Link
                    href={s.id === "top" ? `/${locale}` : `/${locale}#${s.id}`}
                    data-menu-link
                    data-cursor="open"
                    aria-current={isHere ? "location" : undefined}
                    onClick={(e) => go(e, s.id)}
                    className="menu-row group/row relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 py-2 outline-offset-[-2px] md:grid-cols-[4rem_1fr_16rem_auto] md:py-3"
                    style={{ "--i": i } as CSSProperties}
                  >
                    <span className="menu-row-mask col-span-full row-start-1 grid grid-cols-subgrid items-center">
                      <span className="menu-row-in col-span-full grid grid-cols-subgrid items-center">
                        <span className="label relative z-10 flex items-center gap-2 text-muted transition-colors duration-(--duration-fast) group-hover/row:text-bg group-focus-visible/row:text-bg">
                          {pad(i + 1)}
                          <span
                            aria-hidden
                            className={`size-1.5 rounded-full bg-accent transition-opacity duration-(--duration-fast) ${isHere ? "opacity-100" : "opacity-0 group-hover/row:opacity-100 group-focus-visible/row:opacity-100"}`}
                          />
                        </span>
                        <span className="relative z-10 font-display text-[clamp(2.4rem,7.5vw,7rem)] font-medium uppercase leading-[0.95] tracking-[-0.045em] transition-[color,translate] duration-(--duration-base) ease-(--ease-out-expo) group-hover/row:translate-x-3 group-hover/row:text-bg group-focus-visible/row:translate-x-3 group-focus-visible/row:text-bg">
                          {t.nav[s.key]}
                        </span>
                        <span className="label relative z-10 hidden text-muted transition-colors duration-(--duration-fast) group-hover/row:text-bg group-focus-visible/row:text-bg md:block">
                          {t.menu.desc[s.key]}
                        </span>
                        <span
                          aria-hidden
                          className="relative z-10 font-mono text-xl transition-[rotate,color] duration-(--duration-base) ease-(--ease-out-expo) group-hover/row:rotate-45 group-hover/row:text-bg group-focus-visible/row:rotate-45 group-focus-visible/row:text-bg"
                        >
                          ↗
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="menu-meta flex flex-wrap items-center gap-x-8 gap-y-4 border-t hairline pt-4">
          <Label>{site.location.verified ? site.location.value : "—"}</Label>
          <a href={`mailto:${site.email.value}`} className="label text-muted transition-colors hover:text-fg">
            {site.email.value}
          </a>
          <div className="ml-auto flex items-center gap-6 md:hidden">
            <ThemeSwitcher labels={t.theme} />
            <LanguageSwitcher current={locale} groupLabel={t.a11y.languageSwitch} onSwitch={onClose} />
          </div>
        </div>
      </div>
    </div>
  );
}
