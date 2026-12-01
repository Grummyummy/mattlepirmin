import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { Label } from "@/components/ui/Label";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/work/MediaFrame";

type Props = { locale: Locale; t: Pick<Dictionary, "about" | "caseStudy" | "common"> };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 02 — ABOUT. The one light section: a deliberate change of temperature mid-page.
 * Copy here is taken from the existing schirmin.com (Pirmin's own words); everything
 * else that isn't verified is a labelled placeholder.
 */
export function About({ locale, t }: Props) {
  const a = t.about;
  return (
    <section id="about" data-section data-theme="light" aria-labelledby="about-title" className="py-(--spacing-section)">
      <div className="container-page">
        <SectionHeader index="02" label={a.label} />

        <div className="grid-editorial mt-12 gap-y-12 md:mt-20">
          {/* Portrait — offset, tall, slightly parallaxed against the text column */}
          <div className="col-span-4 md:col-span-4 md:row-span-2" data-parallax="0.05">
            <Reveal variant="clip" data-cursor="discover">
              <MediaFrame media={{ kind: "placeholder", ratio: "4/5", tone: "concrete" }} locale={locale} placeholderLabel={a.portrait} />
            </Reveal>
          </div>

          <div className="col-span-4 md:col-span-7 md:col-start-6">
            <RevealText as="h2" id="about-title" text={a.title} className="block text-headline" />
            <Reveal as="p" delay={200} className="mt-10 max-w-[38ch] text-lead">{a.bio}</Reveal>
            <Reveal as="p" delay={260} className="mt-6 max-w-[48ch] text-concrete-dark">
              <Label>{t.common.placeholder}</Label> — {a.bioPlaceholder}
            </Reveal>
          </div>

          {/* Disciplines — an index, not a tag cloud */}
          <div className="col-span-4 md:col-span-7 md:col-start-6">
            <Reveal>
              <Label as="h3" tone="muted">{a.disciplines}</Label>
            </Reveal>
            <ol className="mt-4 border-t hairline">
              {a.disciplineList.map((d, i) => (
                <Reveal
                  as="li"
                  key={d}
                  delay={i * 50}
                  className="group/d flex items-baseline gap-5 border-b hairline py-3 transition-[padding] duration-(--duration-base) ease-(--ease-out-expo) hover:pl-3"
                >
                  <Label className="w-6">{pad(i + 1)}</Label>
                  <span className="font-display text-title">{d}</span>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>

        <div className="grid-editorial mt-20 gap-y-10">
          {[
            { label: a.tools, text: a.toolsPlaceholder },
            { label: a.timeline, text: a.timelinePlaceholder },
          ].map((b, i) => (
            <Reveal key={b.label} delay={i * 100} className="col-span-4 border-t hairline pt-4 md:col-span-5 md:even:col-start-7">
              <Label as="h3">{b.label}</Label>
              <p className="mt-4 text-concrete-dark">— {t.common.placeholder}: {b.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
