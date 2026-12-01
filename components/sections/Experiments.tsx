import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { Label } from "@/components/ui/Label";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { ExperimentStage } from "@/components/experiments/ExperimentStage";

type Props = { t: Pick<Dictionary, "experiments"> };

/**
 * 03 — EXPERIMENTS. The loosest section of the site: live, interactive studies.
 * They are real (built and running here), so nothing is invented — and each one
 * only animates while it is on screen.
 */
export function Experiments({ t }: Props) {
  const e = t.experiments;
  const items = [
    { id: "flow", n: "E.01", ...e.items.flow, frame: "md:col-span-8 aspect-[4/3] md:aspect-[16/10]" , col: "md:col-span-8" },
    { id: "lens", n: "E.02", ...e.items.lens, frame: "aspect-[4/5]", col: "md:col-span-4 md:mt-[18vh]" },
    { id: "repel", n: "E.03", ...e.items.repel, frame: "aspect-[4/3] md:aspect-[21/8]", col: "md:col-span-10 md:col-start-2" },
  ] as const;

  return (
    <section id="experiments" data-section aria-labelledby="experiments-title" className="container-page py-(--spacing-section)">
      <SectionHeader index="03" label={e.label} meta={e.builtHere} />

      <div className="grid-editorial mt-12 gap-y-8 md:mt-16">
        <RevealText as="h2" id="experiments-title" text={e.title} className="col-span-4 block text-display md:col-span-9" />
        <Reveal as="p" delay={200} className="col-span-4 self-end text-concrete-light md:col-span-3">
          {e.intro}
        </Reveal>
      </div>

      <div className="grid-editorial mt-16 gap-y-16 md:mt-24 md:gap-y-24">
        {items.map((item) => (
          <figure key={item.id} className={`col-span-4 ${item.col}`}>
            <Reveal variant="clip">
              <div className={`relative overflow-hidden border hairline bg-obsidian ${item.frame}`}>
                <ExperimentStage kind={item.id} word={"word" in item ? item.word : undefined} />
                <span className="label pointer-events-none absolute left-4 top-4 text-concrete-light">{item.n}</span>
                <span className="label pointer-events-none absolute right-4 top-4 flex items-center gap-2 text-concrete-light">
                  <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-lime motion-reduce:animate-none" />
                  {e.interact}
                </span>
              </div>
            </Reveal>
            <Reveal as="figcaption" delay={100} className="mt-4 grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 border-t hairline pt-3">
              <h3 className="font-display text-title">{item.title}</h3>
              <Label className="self-center text-right">{item.tech}</Label>
              <p className="col-span-2 max-w-[52ch] text-concrete-light">{item.text}</p>
            </Reveal>
          </figure>
        ))}
      </div>
    </section>
  );
}
