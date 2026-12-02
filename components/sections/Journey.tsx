import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { journey } from "@/content/journey";
import { Label } from "@/components/ui/Label";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { RevealText, Reveal } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/work/MediaFrame";
import { JourneyTrack } from "./JourneyTrack";

type Props = { locale: Locale; t: Pick<Dictionary, "journey" | "common"> };

const pad = (n: number) => String(n).padStart(2, "0");
const tones = ["concrete", "chrome", "bone", "lime"] as const;

/**
 * 03 — MY JOURNEY. A horizontal timeline.
 *  · Desktop (≥ 768px wide, ≥ 640px tall, motion allowed): the section pins; scrolling down moves the track sideways.
 *    A rail runs through every milestone, nodes light up as they pass, a thin lime line at the bottom fills.
 *  · Mobile, reduced motion, no JS: the same track is a native horizontal scroller with snap points.
 * The DOM is identical in both modes — JourneyTrack only measures and writes transforms/variables.
 * Milestones come from content/journey.ts — only confirmed events, the rest are marked slots.
 */
export function Journey({ locale, t }: Props) {
  const j = t.journey;
  const total = pad(journey.length);

  return (
    <section id="journey" data-section aria-labelledby="journey-title" className="journey relative">
      <div className="journey-frame flex flex-col py-(--spacing-section)">
        <div className="container-page">
          <SectionHeader index="03" label={j.label} />
        </div>

        <div
          className="journey-track mt-10 md:mt-14"
          role="region"
          aria-label={j.timeline}
          tabIndex={0}
        >
          <div className="journey-inner flex w-max items-stretch">
          {/* Opening panel: the section title travels with the track */}
          <div className="journey-intro flex shrink-0 flex-col justify-between gap-10 pr-[12vw]">
            <RevealText as="h2" id="journey-title" text={j.title} className="block max-w-[8ch] text-display" />
            <div>
              <Reveal as="p" delay={200} className="max-w-[26ch] text-lead text-muted">
                {j.intro}
              </Reveal>
              <Label className="mt-6 flex items-center gap-3">
                <span className="hidden md:inline">{j.scroll}</span>
                <span className="md:hidden">{j.swipe}</span>
                <span aria-hidden className="journey-nudge inline-block">→</span>
              </Label>
            </div>
          </div>

          <ol className="relative flex shrink-0">
            {/* Rail through all nodes */}
            <span aria-hidden className="absolute left-0 right-0 top-[0.4375rem] h-px bg-line" />
            {journey.map((m, i) => {
              const title = m.title?.[locale];
              const period = m.current ? j.now : (m.period?.[locale] ?? null);
              return (
                <li
                  key={m.id}
                  data-journey-item
                  aria-current={m.current ? "step" : undefined}
                  className="journey-item relative w-[min(26rem,78vw)] shrink-0 snap-start pr-[clamp(2rem,6vw,6rem)]"
                >
                  {/* Node on the rail */}
                  <span aria-hidden className="relative flex size-3.5">
                    {m.current ? (
                      <>
                        <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-40 motion-reduce:hidden" />
                        <span className="relative size-3.5 rounded-full bg-accent" />
                      </>
                    ) : (
                      <span className={`relative size-3.5 rounded-full border border-line-strong bg-bg ${title ? "" : "border-dashed"}`}>
                        <span className="journey-node-on absolute -inset-px rounded-full border border-accent-fg bg-accent-fg/20" />
                      </span>
                    )}
                  </span>

                  <div className="journey-card mt-8">
                    <div className="flex items-baseline justify-between gap-4">
                      <Label tone={m.current ? "accent" : "default"}>{period ?? `— ${j.dateFollows}`}</Label>
                      <Label>
                        {pad(i + 1)} / {total}
                      </Label>
                    </div>

                    {/* Room for a personal image — placeholder until a real one exists */}
                    <MediaFrame
                      media={{ kind: "placeholder", ratio: "4/3", tone: tones[i % tones.length] }}
                      locale={locale}
                      placeholderLabel={j.image}
                      className="journey-media mt-5"
                    />

                    {title ? (
                      <p className={`mt-6 max-w-[22ch] font-display ${m.current ? "text-title text-fg" : "text-title"}`}>{title}</p>
                    ) : (
                      <p className="mt-6 max-w-[34ch] text-muted">
                        <Label as="span">{t.common.placeholder}</Label> — {j.placeholder}
                      </p>
                    )}
                    {m.body ? <p className="mt-4 max-w-[40ch] text-muted">{m.body[locale]}</p> : null}
                  </div>
                </li>
              );
            })}
          </ol>
          </div>
        </div>

        {/* Progress — a thin line that fills as the timeline is travelled */}
        <div className="container-page mt-10 md:mt-14" aria-hidden>
          <div className="flex items-center gap-6">
            <Label>{j.progress}</Label>
            <span className="relative h-px flex-1 bg-line">
              <span className="journey-bar absolute inset-0 origin-left bg-accent-fg" />
            </span>
            <Label className="tabular-nums">
              <span data-journey-count>01</span> / {total}
            </Label>
          </div>
        </div>
      </div>
      <JourneyTrack />
    </section>
  );
}
