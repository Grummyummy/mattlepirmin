import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { Label } from "@/components/ui/Label";
import { Reveal, RevealText } from "@/components/motion/Reveal";

type Props = { t: Pick<Dictionary, "intro"> };

/**
 * INTRODUCTION — short, typographic, no cards. The statement is set huge and off-axis;
 * the body sits low on the opposite side so the eye travels diagonally across the grid.
 */
export function Intro({ t }: Props) {
  return (
    <section id="intro" data-section aria-labelledby="intro-title" className="container-page py-(--spacing-section)">
      <div className="grid-editorial gap-y-10">
        <Reveal className="col-span-4 flex items-center gap-3 md:col-span-3">
          <span aria-hidden className="h-px w-8 bg-lime" />
          <Label>{t.intro.label}</Label>
        </Reveal>
        <RevealText as="h2" id="intro-title" text={t.intro.title} className="col-span-4 block text-display md:col-span-9 md:col-start-2" />
        <div className="col-span-4 md:col-span-4 md:col-start-8" data-parallax="0.06">
          <Reveal as="p" delay={250} className="text-lead text-concrete-light">
            {t.intro.body}
          </Reveal>
          <Reveal delay={350} className="mt-8 border-t hairline pt-3">
            <Label>{t.intro.fields}</Label>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
