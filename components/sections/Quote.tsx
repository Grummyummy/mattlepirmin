import type { CSSProperties } from "react";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { Label } from "@/components/ui/Label";

type Props = { t: Pick<Dictionary, "quote"> };

/**
 * QUOTE — a pause between the work and the journey. The page's one inverse surface
 * (light on dark theme, dark on light theme). Words light up one after another while the quote
 * scrolls through the viewport (CSS reads --progress from MotionProvider; no JS per word).
 * Original, unattributed line — never attribute a quote that can't be verified.
 */
export function Quote({ t }: Props) {
  const words = t.quote.text.split(" ");
  return (
    <section id="quote" data-section data-surface="inverse" aria-label={t.quote.label} className="py-(--spacing-section)">
      <div className="container-page grid-editorial gap-y-10">
        <Label className="col-span-4 md:col-span-2">✳ {t.quote.label}</Label>
        <blockquote className="col-span-4 md:col-span-10" data-progress="0.85,0.6">
          <p className="font-display text-display" style={{ "--n": words.length } as CSSProperties}>
            {words.map((w, i) => (
              <span key={i}>
                <span className="quote-word" data-accent={w === t.quote.accent ? "" : undefined} style={{ "--i": i } as CSSProperties}>
                  {w}
                </span>
                {i < words.length - 1 ? " " : null}
              </span>
            ))}
          </p>
        </blockquote>
      </div>
    </section>
  );
}
