"use client";

import { useEffect, useState } from "react";

/** Copies the address and confirms in place (aria-live), no toast. */
export function CopyButton({ value, label, done }: { value: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(id);
  }, [copied]);

  return (
    <button
      type="button"
      data-cursor="link"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
        } catch {
          /* clipboard blocked — the mailto link still works */
        }
      }}
      className="label py-2 text-concrete-light transition-colors hover:text-lime"
    >
      <span aria-live="polite">{copied ? `✓ ${done}` : label}</span>
    </button>
  );
}

/** Live local time for a verified time zone. Renders nothing on the server to avoid hydration mismatch. */
export function LocalTime({ timeZone, locale }: { timeZone: string; locale: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(locale, { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    const update = () => setNow(fmt.format(new Date()));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [timeZone, locale]);
  return <span className="tabular-nums">{now ?? "--:--:--"}</span>;
}
