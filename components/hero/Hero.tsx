import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { site } from "@/content/site";
import { Label } from "@/components/ui/Label";
import { HeroCanvas } from "./HeroCanvas";
import { HeroPointer } from "./HeroPointer";

/** One span per letter, for the pointer interaction. Hidden from assistive tech — the h1 carries an sr-only copy. */
const chars = (word: string) =>
  word.split("").map((c, i) => (
    <span key={i} data-hero-char className="inline-block origin-bottom">
      {c}
    </span>
  ));

type Props = { t: Pick<Dictionary, "hero" | "common"> };

/**
 * 01 — HERO
 * The name is set huge and sits *in front of* the sculpture with mix-blend-difference,
 * so wherever chrome highlights pass behind the letters, the type inverts — text and object
 * read as one composition rather than a label on top of a render.
 * Text is server-rendered and visible immediately; the 3D layer fades in when ready.
 */
export function Hero({ t }: Props) {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="grain relative flex min-h-svh flex-col overflow-hidden pt-(--spacing-nav)"
    >
      {/* Ambient light pool — visible instantly, and the backdrop the sculpture fades into. Drifts against the cursor (deepest layer). */}
      <div aria-hidden className="hero-depth pointer-events-none absolute inset-0 [--depth:-28px]">
        <div className="absolute right-[-12vw] top-[2vh] size-[min(95vw,64rem)] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--fg)_7%,transparent),rgb(184_243_74/0.03)_55%,transparent)] blur-2xl max-md:left-1/2 max-md:right-auto max-md:-translate-x-1/2" />
      </div>

      <HeroCanvas />
      <HeroPointer />

      <div className="container-page grid-editorial relative mt-auto gap-y-6 pb-8 md:gap-y-8 md:pb-10">
        <div className="hero-reveal col-span-4 flex items-center gap-3 md:col-span-12" style={{ animationDelay: "100ms" }}>
          <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-accent motion-reduce:animate-none" />
          <Label>{t.hero.eyebrow}</Label>
        </div>

        <h1 id="hero-title" className="col-span-4 text-mega text-fg mix-blend-difference md:col-span-12 [[data-theme=light]_&]:mix-blend-normal">
          <span className="sr-only">Pirmin Mattle.</span>
          {/* pt/-mt: headroom so lifted letters are not clipped by the reveal mask */}
          <span aria-hidden className="-mt-[0.12em] block overflow-hidden pb-[0.06em] pt-[0.12em]">
            <span className="hero-line block" style={{ animationDelay: "150ms" }}>{chars("Pirmin")}</span>
          </span>
          <span aria-hidden className="-mt-[0.18em] block overflow-hidden pb-[0.06em] pt-[0.12em]">
            <span className="hero-line block pl-[0.6em] md:pl-[1.4em]" style={{ animationDelay: "260ms" }}>
              {chars("Mattle")}
              <span data-hero-dot className="inline-block text-accent-fg">.</span>
            </span>
          </span>
        </h1>

        <p className="hero-reveal hero-depth col-span-4 font-display text-title text-fg [--depth:10px] md:col-span-5 md:col-start-1" style={{ animationDelay: "520ms" }}>
          {t.hero.tagline}
        </p>
        <p
          className="hero-reveal hero-depth col-span-4 max-w-[34ch] text-lead text-muted [--depth:16px] md:col-span-4 md:col-start-9 md:self-end"
          style={{ animationDelay: "620ms" }}
        >
          {t.hero.positioning}
        </p>

        <div
          className="hero-reveal col-span-4 flex items-center justify-between border-t hairline pt-4 md:col-span-12"
          style={{ animationDelay: "760ms" }}
        >
          <a href="#intro" data-cursor="magnetic" className="label group flex items-center gap-3 text-muted transition-colors hover:text-fg">
            <span aria-hidden className="relative block h-6 w-px overflow-hidden bg-line-strong">
              <span className="scroll-tick absolute inset-x-0 top-0 h-2 bg-accent" />
            </span>
            {t.hero.scroll}
          </a>
          <div className="flex items-center gap-6">
            <Label className="hidden md:inline">
              {site.location.verified ? site.location.value : t.hero.locationPlaceholder}
            </Label>
          </div>
        </div>
      </div>
    </section>
  );
}
