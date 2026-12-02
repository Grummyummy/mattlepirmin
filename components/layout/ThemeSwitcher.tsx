"use client";

import { useEffect, useState } from "react";
import { setTheme, syncThemeColor, useTheme } from "@/lib/theme";

type Props = {
  labels: { dark: string; light: string; toDark: string; toLight: string };
  className?: string;
  /** Show the "Dark / Light" text next to the glyph. */
  showText?: boolean;
};

/**
 * Minimal theme toggle: a half-filled disc that turns 180° — the filled half is the active theme —
 * next to a mono DARK / LIGHT label. One button, both themes, no sun/moon clichés.
 */
export function ThemeSwitcher({ labels, className = "", showText = true }: Props) {
  const theme = useTheme();
  // The server renders "dark"; render the real state only after mount to avoid a hydration mismatch.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => syncThemeColor(theme), [theme]);
  const current = mounted ? theme : "dark";
  const next = current === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      data-cursor="link"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setTheme(next, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      className={`group/theme flex h-10 items-center gap-2.5 ${className}`}
    >
      <span
        aria-hidden
        className="relative block size-3.5 overflow-hidden rounded-full border border-current transition-transform duration-(--duration-slow) ease-(--ease-out-expo)"
        style={{ transform: `rotate(${current === "light" ? 180 : 0}deg)` }}
      >
        <span className="absolute inset-y-0 left-0 w-1/2 bg-current" />
      </span>
      {showText ? (
        <span className="label flex gap-1.5">
          <span className={current === "dark" ? "text-fg" : "text-muted transition-colors group-hover/theme:text-fg"}>{labels.dark}</span>
          <span aria-hidden className="text-faint">/</span>
          <span className={current === "light" ? "text-fg" : "text-muted transition-colors group-hover/theme:text-fg"}>{labels.light}</span>
        </span>
      ) : null}
      {/* Name = visible text first (voice control), then the action for screen readers */}
      <span className="sr-only"> — {next === "light" ? labels.toLight : labels.toDark}</span>
    </button>
  );
}
