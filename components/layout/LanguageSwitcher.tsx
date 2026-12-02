"use client";

import { usePathname, useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { LOCALE_COOKIE, localeSwitchLabels, locales, type Locale } from "@/lib/i18n/config";

type Props = {
  current: Locale;
  groupLabel: string;
  className?: string;
  onSwitch?: () => void;
};

/** The section currently in view: explicit hash first, otherwise the [data-section] crossing the viewport centre. */
function currentSectionHash(): string {
  if (window.location.hash) return window.location.hash;
  const mid = window.innerHeight / 2;
  for (const el of document.querySelectorAll<HTMLElement>("[data-section]")) {
    const r = el.getBoundingClientRect();
    if (r.top <= mid && r.bottom >= mid) return el.id ? `#${el.id}` : "";
  }
  return "";
}

/**
 * DE / EN. Swaps the locale segment, keeps the page, and keeps the section the reader is looking at.
 * Remembers the choice in a cookie so the proxy respects it on the next visit to "/".
 */
export function LanguageSwitcher({ current, groupLabel, className = "", onSwitch }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const pathFor = (target: Locale) => {
    const parts = pathname.split("/");
    parts[1] = target;
    return parts.join("/") || `/${target}`;
  };

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, target: Locale) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=31536000; samesite=lax`;
    onSwitch?.();
    if (target === current) return;
    router.push(pathFor(target) + currentSectionHash(), { scroll: false });
  };

  return (
    <nav aria-label={groupLabel} className={`flex items-center gap-1.5 ${className}`}>
      {locales.map((locale, i) => {
        const active = locale === current;
        return (
          <span key={locale} className="flex items-center gap-1.5">
            {i > 0 ? <span aria-hidden className="label text-muted">/</span> : null}
            <a
              href={pathFor(locale)}
              hrefLang={locale}
              lang={locale}
              aria-current={active ? "true" : undefined}
              onClick={(e) => handleClick(e, locale)}
              className={`label py-2 transition-colors duration-(--duration-fast) ${
                active ? "text-fg" : "text-muted hover:text-accent-fg"
              }`}
            >
              {locale.toUpperCase()}
              {/* Visible text stays first in the accessible name (voice control: "click EN") */}
              {active ? null : <span className="sr-only"> — {localeSwitchLabels[locale]}</span>}
            </a>
          </span>
        );
      })}
    </nav>
  );
}
