"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { sections, site } from "@/content/site";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Wordmark } from "@/components/ui/Wordmark";

type Props = {
  locale: Locale;
  nav: Record<(typeof sections)[number]["key"], string>;
  a11y: { mainNavigation: string; openMenu: string; closeMenu: string; languageSwitch: string; menu: string; close: string };
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Fixed header. Transparent over the hero; once scrolled it condenses into a
 * blurred obsidian bar and hides while scrolling down, returning on scroll up.
 * Scroll state is written to data attributes directly — no React re-render per scroll frame.
 */
export function Navigation({ locale, nav, a11y }: Props) {
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  // Scroll → data-scrolled / data-hidden
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      header.dataset.scrolled = String(y > 24);
      header.dataset.hidden = String(y > window.innerHeight * 0.6 && y > lastY + 2);
      if (y < lastY - 2) header.dataset.hidden = "false";
      lastY = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active section (changes rarely → state is fine here)
  useEffect(() => {
    const targets = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    if (!targets.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  // Mobile menu: scroll lock, Escape, focus handling
  useEffect(() => {
    if (!open) return;
    if (headerRef.current) headerRef.current.dataset.hidden = "false";
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const first = menuRef.current?.querySelector<HTMLElement>("a, button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && menuRef.current) {
        const focusables = [toggleRef.current, ...menuRef.current.querySelectorAll<HTMLElement>("a, button")].filter(Boolean) as HTMLElement[];
        const i = focusables.indexOf(document.activeElement as HTMLElement);
        const next = e.shiftKey ? (i <= 0 ? focusables.length - 1 : i - 1) : (i + 1) % focusables.length;
        e.preventDefault();
        focusables[next].focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      toggleRef.current?.focus();
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
    <header
      ref={headerRef}
      data-scrolled="false"
      data-hidden="false"
      className="group/header fixed inset-x-0 top-0 z-50 transition-transform duration-(--duration-slow) ease-(--ease-out-expo) data-[hidden=true]:-translate-y-full"
    >
      {/* Condensed bar background — fades in once scrolled */}
      <div
        aria-hidden
        className="absolute inset-0 border-b border-transparent bg-obsidian/0 transition-[background-color,border-color,backdrop-filter] duration-(--duration-base) group-data-[scrolled=true]/header:border-line group-data-[scrolled=true]/header:bg-obsidian/70 group-data-[scrolled=true]/header:backdrop-blur-xl"
      />

      <div className="container-page relative flex h-(--spacing-nav) items-center gap-6">
        <Link href={`/${locale}`} className="relative z-10 text-[0.95rem] text-bone" aria-label={site.name} onClick={close}>
          <Wordmark />
        </Link>

        {/* Desktop */}
        <nav aria-label={a11y.mainNavigation} className="ml-auto hidden md:block">
          <ol className="flex items-center gap-8">
            {sections.map((s, i) => {
              const isActive = active === s.id;
              return (
                <li key={s.id}>
                  <Link
                    href={`/${locale}#${s.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className="group/link flex items-baseline gap-2 py-2"
                  >
                    <span
                      className={`label transition-colors duration-(--duration-fast) ${
                        isActive ? "text-lime" : "text-concrete-light group-hover/link:text-lime"
                      }`}
                    >
                      {pad(i + 1)}
                    </span>
                    <span className="relative text-sm font-medium text-bone">
                      {nav[s.key]}
                      <span
                        aria-hidden
                        className={`absolute inset-x-0 -bottom-1 h-px origin-left bg-bone transition-transform duration-(--duration-base) ease-(--ease-out-expo) ${
                          isActive ? "scale-x-100" : "scale-x-0 group-hover/link:scale-x-100"
                        }`}
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>

        <LanguageSwitcher current={locale} groupLabel={a11y.languageSwitch} className="hidden md:flex" />

        {/* Mobile toggle */}
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? a11y.closeMenu : a11y.openMenu}
          onClick={() => setOpen((v) => !v)}
          className="relative z-10 ml-auto flex h-11 items-center gap-3 md:hidden"
        >
          <span className="label text-bone">{open ? a11y.close : a11y.menu}</span>
          <span aria-hidden className="relative block h-3 w-6">
            <span className={`absolute left-0 top-0 h-px w-full bg-bone transition-transform duration-(--duration-base) ease-(--ease-out-expo) ${open ? "translate-y-1.5 rotate-45" : ""}`} />
            <span className={`absolute bottom-0 left-0 h-px w-full bg-bone transition-transform duration-(--duration-base) ease-(--ease-out-expo) ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
          </span>
        </button>
      </div>
    </header>

      {/* Mobile overlay — sibling of the header so `position: fixed` is never trapped by the header's transform */}
      <div
        id="mobile-menu"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label={a11y.mainNavigation}
        hidden={!open}
        className="fixed inset-0 z-40 flex flex-col bg-obsidian px-(--spacing-gutter) pb-8 pt-[calc(var(--spacing-nav)+2rem)] md:hidden"
      >
        <nav aria-label={a11y.mainNavigation}>
          <ol className="flex flex-col">
            {sections.map((s, i) => (
              <li key={s.id} className="border-t hairline">
                <Link href={`/${locale}#${s.id}`} onClick={close} className="flex items-baseline gap-4 py-4">
                  <span className="label text-lime">{pad(i + 1)}</span>
                  <span className="font-display text-headline font-medium">{nav[s.key]}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-auto flex items-end justify-between border-t hairline pt-4">
          <LanguageSwitcher current={locale} groupLabel={a11y.languageSwitch} onSwitch={close} />
          <span className="label text-concrete-light">{site.location.verified ? site.location.value : "—"}</span>
        </div>
      </div>
    </>
  );
}
