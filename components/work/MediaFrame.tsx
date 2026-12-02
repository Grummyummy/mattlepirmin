import Image from "next/image";
import type { Locale } from "@/lib/i18n/config";
import type { Media } from "@/content/projects";

type Props = {
  media: Media;
  locale: Locale;
  /** Shown on placeholder media, e.g. "Image placeholder". */
  placeholderLabel: string;
  /** Large outlined number on placeholders, e.g. "01". */
  index?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
};

const tones: Record<Extract<Media, { kind: "placeholder" }>["tone"], string> = {
  chrome:
    "bg-[radial-gradient(120%_90%_at_30%_20%,#e9e8e2_0%,#8b8b87_18%,#1b1b1a_42%,#5d5d5a_58%,#0d0d0d_80%)] text-bone",
  lime: "bg-[#171716] text-bone [background-image:linear-gradient(rgb(184_243_74/0.18)_1px,transparent_1px),linear-gradient(90deg,rgb(184_243_74/0.18)_1px,transparent_1px)] [background-size:48px_48px]",
  concrete: "bg-[linear-gradient(160deg,#3a3a38_0%,#1a1a19_55%,#0f0f0f_100%)] text-bone",
  bone: "bg-bone-2 text-obsidian",
};

/**
 * One frame for every kind of project media. Placeholders are art-directed in the
 * site palette (never grey boxes) and always labelled, so nobody mistakes them for real work.
 */
export function MediaFrame({ media, locale, placeholderLabel, index, sizes = "100vw", priority, className = "" }: Props) {
  const ratio = media.ratio;

  if (media.kind === "placeholder") {
    return (
      <div
        className={`grain relative overflow-hidden outline -outline-offset-1 outline-line ${tones[media.tone]} ${className}`}
        style={{ aspectRatio: ratio }}
        role="img"
        aria-label={`${placeholderLabel} ${ratio.replace("/", ":")}`}
      >
        {index ? (
          <span
            aria-hidden
            className="absolute -bottom-[0.18em] right-[0.04em] font-display text-[clamp(6rem,18vw,16rem)] leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_currentColor] opacity-25"
          >
            {index}
          </span>
        ) : null}
        <span aria-hidden className="label absolute left-4 top-4 opacity-70">
          {placeholderLabel} — {ratio.replace("/", ":")}
        </span>
      </div>
    );
  }

  if (media.kind === "image") {
    return (
      <div className={`relative overflow-hidden bg-bg-2 ${className}`} style={{ aspectRatio: ratio }}>
        <Image src={media.src} alt={media.alt[locale]} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-bg-2 ${className}`} style={{ aspectRatio: ratio }}>
      <video
        src={media.src}
        poster={media.poster}
        aria-label={media.alt[locale]}
        className="absolute inset-0 size-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="none"
      />
    </div>
  );
}
