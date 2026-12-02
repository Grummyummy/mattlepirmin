import type { CSSProperties } from "react";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { Label } from "@/components/ui/Label";

type Props = { t: Pick<Dictionary, "quote"> };

/**
 * QUOTE — a calm editorial pause between the work and the journey. The page's one inverse surface
 * (light on dark theme, dark on light theme). One colour only: words come into focus one after another
 * as the quote scrolls through (opacity + a breath of blur and lift, overlapping like a soft wave).
 * When the last word lands, a hairline draws underneath and the label lights up — the thought is complete.
 * All driven by --progress from MotionProvider; no JS per word.
 * Original, unattributed line — never attribute a quote that can't be verified.
 */
export function Quote({ t }: Props) {
  const words = t.quote.text.split(" ");
  return (
    <section id="quote" data-section data-surface="inverse" aria-label={t.quote.label} className="py-(--spacing-section)">
      <div className="container-page grid-editorial gap-y-10" data-progress="0.85,0.5">
        <Label className="quote-label col-span-4 md:col-span-2">✳ {t.quote.label}</Label>
        <blockquote className="col-span-4 md:col-span-10">
          <p className="quote-text max-w-[22ch] font-display" style={{ "--n": words.length } as CSSProperties}>
            {words.map((w, i) => (
              <span key={i}>
                <span className="quote-word" style={{ "--i": i } as CSSProperties}>
                  {w}
                </span>
                {i < words.length - 1 ? " " : null}
              </span>
            ))}
          </p>
          <span aria-hidden className="quote-rule mt-10 block h-px max-w-[min(100%,40rem)] bg-fg md:mt-14" />
        </blockquote>
      </div>
    </section>
  );
}
