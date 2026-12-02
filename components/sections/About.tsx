import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { Label } from "@/components/ui/Label";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/work/MediaFrame";

type Props = { locale: Locale; t: Pick<Dictionary, "about" | "caseStudy" | "common"> };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 04 — ABOUT ME. Personal, not a CV: portrait, his own words, a "currently" snapshot, disciplines.
 * The bio is from the existing schirmin.com (Pirmin's own words); everything unverified is marked.
 */
export function About({ locale, t }: Props) {
  const a = t.about;
  const currently = [
    { label: a.apprenticeship, value: a.apprenticeshipValue },
    { label: a.learning, value: null },
    { label: a.offScreen, value: null },
  ];

  return (
    <section id="about" data-section aria-labelledby="about-title" className="py-(--spacing-section)">
      <div className="container-page">
        <SectionHeader index="04" label={a.label} />

        <div className="grid-editorial mt-12 gap-y-12 md:mt-20">
          {/* Portrait — tall, slightly parallaxed against the text column */}
          <div className="col-span-4 md:col-span-4 md:row-span-2" data-parallax="0.05">
            <Reveal variant="clip" data-cursor="discover">
              <MediaFrame media={{ kind: "placeholder", ratio: "4/5", tone: "concrete" }} locale={locale} placeholderLabel={a.portrait} />
            </Reveal>
          </div>

          <div className="col-span-4 md:col-span-7 md:col-start-6">
            <RevealText as="h2" id="about-title" text={a.title} className="block text-headline" />
            <Reveal as="p" delay={200} className="mt-10 max-w-[38ch] text-lead">{a.bio}</Reveal>
            <Reveal as="p" delay={260} className="mt-6 max-w-[48ch] text-muted">
              <Label>{t.common.placeholder}</Label> — {a.bioPlaceholder}
            </Reveal>
          </div>

          {/* Currently — a snapshot of right now */}
          <Reveal as="div" delay={120} className="col-span-4 md:col-span-7 md:col-start-6">
            <Label as="h3" tone="accent">✳ {a.currently}</Label>
            <dl className="mt-4 border-t hairline">
              {currently.map((c) => (
                <div key={c.label} className="grid grid-cols-[minmax(0,10rem)_1fr] gap-x-6 border-b hairline py-3">
                  <Label as="dt">{c.label}</Label>
                  <dd className={c.value ? "text-fg" : "text-muted"}>
                    {c.value ?? `— ${t.common.placeholder}, ${a.follows}`}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div className="grid-editorial mt-20 gap-y-12 md:mt-28">
          {/* Disciplines — an index, not a tag cloud */}
          <div className="col-span-4 md:col-span-7 lg:col-span-8">
            <Reveal>
              <Label as="h3">{a.disciplines}</Label>
            </Reveal>
            <ol className="mt-4 border-t hairline lg:columns-2 lg:gap-x-(--spacing-gutter)">
              {a.disciplineList.map((d, i) => (
                <Reveal
                  as="li"
                  key={d}
                  delay={i * 50}
                  className="flex break-inside-avoid items-baseline gap-5 border-b hairline py-3 transition-[padding] duration-(--duration-base) ease-(--ease-out-expo) hover:pl-3"
                >
                  <Label className="w-6">{pad(i + 1)}</Label>
                  <span className="font-display text-xl">{d}</span>
                </Reveal>
              ))}
            </ol>
          </div>

          <Reveal delay={100} className="col-span-4 md:col-span-4 md:col-start-9">
            <Label as="h3">{a.tools}</Label>
            <p className="mt-4 border-t hairline pt-3 text-muted">— {t.common.placeholder}: {a.toolsPlaceholder}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
