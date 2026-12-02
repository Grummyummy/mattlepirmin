import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { journey } from "@/content/journey";
import { Label } from "@/components/ui/Label";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, RevealText } from "@/components/motion/Reveal";

type Props = { locale: Locale; t: Pick<Dictionary, "journey" | "common"> };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 03 — MY JOURNEY. A vertical timeline: one rail, one node per milestone.
 * The rail fills with scroll progress; past milestones light up (CSS reads --progress).
 * Milestones come from content/journey.ts — only confirmed events, the rest are marked slots.
 */
export function Journey({ locale, t }: Props) {
  const j = t.journey;
  return (
    <section id="journey" data-section aria-labelledby="journey-title" className="container-page py-(--spacing-section)">
      <SectionHeader index="03" label={j.label} />
      <div className="grid-editorial mt-12 gap-y-8 md:mt-16">
        <RevealText as="h2" id="journey-title" text={j.title} className="col-span-4 block text-display md:col-span-8" />
        <Reveal as="p" delay={200} className="col-span-4 self-end text-lead text-muted md:col-span-4">
          {j.intro}
        </Reveal>
      </div>

      <div className="relative mt-16 md:mt-24" data-progress="0.7,0.55">
        {/* Rail — sits on the node column on every breakpoint */}
        <span aria-hidden className="absolute bottom-0 left-[0.4375rem] top-0 w-px [mask-image:linear-gradient(to_bottom,black_75%,transparent)] bg-line md:left-[calc(25%+0.4375rem)]" />
        <span
          aria-hidden
          className="journey-fill absolute bottom-0 left-[0.4375rem] top-0 w-px origin-top bg-accent-fg [mask-image:linear-gradient(to_bottom,black_75%,transparent)] md:left-[calc(25%+0.4375rem)]"
        />

        <ol>
          {journey.map((m, i) => {
            const title = m.title?.[locale];
            const period = m.current ? j.now : (m.period?.[locale] ?? null);
            return (
              <Reveal
                as="li"
                key={m.id}
                data-progress="0.7,0.6"
                delay={i * 80}
                aria-current={m.current ? "step" : undefined}
                className="relative grid grid-cols-[1rem_minmax(0,1fr)] gap-x-6 py-10 md:grid-cols-[25%_1rem_minmax(0,1fr)] md:gap-x-0 md:py-14"
              >
                {/* Period — left column on desktop, above the title on mobile */}
                <div className="col-start-2 row-start-1 md:col-start-1 md:pr-10 md:text-right">
                  {period ? (
                    <Label tone={m.current ? "accent" : "default"}>{period}</Label>
                  ) : (
                    <Label>— {j.dateFollows}</Label>
                  )}
                </div>

                {/* Node */}
                <span aria-hidden className="col-start-1 row-span-2 row-start-1 flex justify-center pt-1 md:col-start-2">
                  {m.current ? (
                    <span className="relative flex size-3.5">
                      <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-40 motion-reduce:hidden" />
                      <span className="relative size-3.5 rounded-full bg-accent" />
                    </span>
                  ) : (
                    <span className={`relative size-3.5 rounded-full border border-line-strong bg-bg ${title ? "" : "border-dashed"}`}>
                      {/* Lights up once the scroll fill reaches this milestone */}
                      <span className="journey-node-on absolute -inset-px rounded-full border border-accent-fg" />
                    </span>
                  )}
                </span>

                <div className="col-start-2 row-start-2 mt-3 md:col-start-3 md:row-start-1 md:mt-0 md:pl-10">
                  <Label className="mb-3 block">{pad(i + 1)}</Label>
                  {title ? (
                    <p className={`max-w-[24ch] font-display ${m.current ? "text-headline" : "text-title"}`}>{title}</p>
                  ) : (
                    <p className="max-w-[44ch] text-muted">
                      <Label as="span">{t.common.placeholder}</Label> — {j.placeholder}
                    </p>
                  )}
                  {m.body ? <p className="mt-4 max-w-[48ch] text-muted">{m.body[locale]}</p> : null}
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
