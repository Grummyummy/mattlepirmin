import { Fragment, type CSSProperties, type ElementType, type ReactNode } from "react";

/**
 * Motion primitives. Server components — they only emit markup + data attributes;
 * MotionProvider adds `.is-in` when they scroll into view, CSS does the rest.
 *
 *   <Reveal>              fade + rise          (blocks, paragraphs)
 *   <Reveal variant="clip"> wipe up from a mask (images, media)
 *   <RevealText text="…">  word-by-word rise from line masks (headlines)
 */

type RevealProps = {
  as?: ElementType;
  variant?: "fade" | "clip";
  /** Delay in ms — use for intentional sequencing, not decoration. */
  delay?: number;
  className?: string;
  children: ReactNode;
} & Record<string, unknown>;

export function Reveal({ as: Tag = "div", variant = "fade", delay = 0, className = "", children, ...rest }: RevealProps) {
  return (
    <Tag data-reveal={variant} className={className} style={{ "--reveal-delay": `${delay}ms` } as CSSProperties} {...rest}>
      {children}
    </Tag>
  );
}

type RevealTextProps = {
  as?: ElementType;
  text: string;
  delay?: number;
  /** ms between words */
  stagger?: number;
  className?: string;
  id?: string;
};

/**
 * Splits on spaces; each word rises out of its own mask. Line breaks stay natural and responsive.
 * Words remain real text in the DOM, so screen readers and search engines read the sentence as-is.
 */
export function RevealText({ as: Tag = "span", text, delay = 0, stagger = 45, className = "", id }: RevealTextProps) {
  const words = text.split(" ");
  return (
    <Tag id={id} data-reveal="words" className={className}>
      {words.map((word, i) => (
        // The space must sit *between* the inline-block masks — inside one it would collapse.
        <Fragment key={i}>
          <span className="reveal-word-mask">
            <span className="reveal-word" style={{ "--reveal-delay": `${delay + i * stagger}ms` } as CSSProperties}>
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
