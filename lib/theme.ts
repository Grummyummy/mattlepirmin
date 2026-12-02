"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "./theme-script";

/**
 * THEME — the single source of truth for dark/light.
 *
 * · <html data-theme> holds the active theme; an inline script (THEME_SCRIPT, in the layout <head>)
 *   sets it before first paint so there is never a flash of the wrong theme.
 * · First visit: follow the OS. After the visitor chooses, the choice is remembered (localStorage).
 * · Everything else (CSS tokens, cursor, 3D lighting) reads <html data-theme> — nothing else stores theme state.
 */

export type Theme = "dark" | "light";

const read = (): Theme => (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  // Until the visitor picks a theme, keep following the OS live.
  const mql = window.matchMedia("(prefers-color-scheme: light)");
  const onOs = () => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(THEME_STORAGE_KEY);
    } catch {}
    if (stored !== "light" && stored !== "dark") apply(mql.matches ? "light" : "dark");
  };
  mql.addEventListener("change", onOs);
  return () => {
    mo.disconnect();
    mql.removeEventListener("change", onOs);
  };
}

function apply(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

const THEME_COLOR: Record<Theme, string> = { dark: "#101010", light: "#f0efea" };

/**
 * Browser UI colour (address bar on mobile). The <meta name="theme-color"> tags follow the OS by
 * default; once the page knows its active theme, both are pointed at that theme's background.
 */
export function syncThemeColor(theme: Theme) {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => (m.content = THEME_COLOR[theme]));
}

/** Live theme for components. Server snapshot is "dark" (the primary experience). */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => "dark");
}

/**
 * Switch theme and remember it. With View Transitions the new theme grows as a circle
 * from the toggle (origin in px); otherwise CSS colour transitions take over.
 */
export function setTheme(theme: Theme, origin?: { x: number; y: number }) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}

  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };

  if (!reduced && typeof doc.startViewTransition === "function") {
    if (origin) {
      root.style.setProperty("--vt-x", `${origin.x}px`);
      root.style.setProperty("--vt-y", `${origin.y}px`);
    }
    doc.startViewTransition(() => apply(theme));
    return;
  }

  root.classList.add("theme-fade");
  apply(theme);
  window.setTimeout(() => root.classList.remove("theme-fade"), 500);
}
