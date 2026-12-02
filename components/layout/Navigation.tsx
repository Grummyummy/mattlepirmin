"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { site } from "@/content/site";
import { Wordmark } from "@/components/ui/Wordmark";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { MenuOverlay } from "./MenuOverlay";

type Props = {
  locale: Locale;
  t: Pick<Dictionary, "nav" | "menu" | "theme" | "a11y">;
};

/**
 * Header: wordmark · theme · DE/EN · MENU. Everything else lives in the full-screen menu.
 * Transparent at the top; condenses into a blurred bar once scrolled; hides while scrolling down.
 * Scroll state is written to data attributes — no React re-render per scroll frame.
 */
export function Navigation({ locale, t }: Props) {
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = useCallback(() => setOpen(false), []);

  // Close on route change
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      header.dataset.scrolled = String(y > 24);
      if (header.dataset.menu !== "open") {
        if (y > window.innerHeight * 0.6 && y > lastY + 2) header.dataset.hidden = "true";
        if (y < lastY - 2 || y < window.innerHeight * 0.6) header.dataset.hidden = "false";
      }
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

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    header.dataset.menu = open ? "open" : "closed";
    if (open) header.dataset.hidden = "false";
  }, [open]);

  return (
    <>
      <header
        ref={headerRef}
        data-scrolled="false"
        data-hidden="false"
        data-menu="closed"
        className="group/header fixed inset-x-0 top-0 z-50 transition-transform duration-(--duration-slow) ease-(--ease-out-expo) data-[hidden=true]:-translate-y-full"
      >
        {/* Condensed bar — fades in once scrolled, stays clear while the menu is open */}
        <div
          aria-hidden
          className="absolute inset-0 border-b border-transparent transition-[background-color,border-color,backdrop-filter] duration-(--duration-base) group-data-[scrolled=true]/header:border-line group-data-[scrolled=true]/header:bg-bg/75 group-data-[scrolled=true]/header:backdrop-blur-xl group-data-[menu=open]/header:border-transparent group-data-[menu=open]/header:bg-transparent group-data-[menu=open]/header:backdrop-blur-none"
        />

        <div className="container-page relative flex h-(--spacing-nav) items-center gap-4 md:gap-8">
          <Link href={`/${locale}`} className="whitespace-nowrap text-[0.95rem] text-fg" aria-label={site.name} onClick={() => setOpen(false)}>
            <Wordmark />
          </Link>

          <div className="ml-auto flex items-center gap-4 md:gap-8">
            <ThemeSwitcher labels={t.theme} className="max-md:[&_.label]:hidden" />
            {/* Very narrow phones: DE/EN moves into the menu only (it is always there on mobile) */}
            <div className="max-[379px]:hidden">
              <LanguageSwitcher current={locale} groupLabel={t.a11y.languageSwitch} />
            </div>
            <button
              ref={buttonRef}
              type="button"
              data-cursor="link"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? t.a11y.closeMenu : t.a11y.openMenu}
              onClick={() => setOpen((v) => !v)}
              className="group/menu flex h-10 items-center gap-3"
            >
              {/* Both words share one grid cell → the button is as wide as the longer one ("Schließen") */}
              <span className="label grid overflow-hidden text-right text-fg">
                <span className={`col-start-1 row-start-1 transition-transform duration-(--duration-base) ease-(--ease-out-expo) ${open ? "-translate-y-full" : ""}`}>
                  {t.a11y.menu}
                </span>
                <span aria-hidden className={`col-start-1 row-start-1 transition-transform duration-(--duration-base) ease-(--ease-out-expo) ${open ? "" : "translate-y-full"}`}>
                  {t.a11y.close}
                </span>
              </span>
              <span aria-hidden className="relative block h-3 w-6">
                <span className={`absolute left-0 top-0 h-px w-full bg-fg transition-transform duration-(--duration-base) ease-(--ease-out-expo) ${open ? "translate-y-1.5 rotate-45" : "group-hover/menu:translate-x-1"}`} />
                <span className={`absolute bottom-0 left-0 h-px w-full bg-fg transition-transform duration-(--duration-base) ease-(--ease-out-expo) ${open ? "-translate-y-1.5 -rotate-45" : "group-hover/menu:-translate-x-1"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <MenuOverlay locale={locale} open={open} onClose={close} toggleRef={buttonRef} t={t} />
    </>
  );
}
