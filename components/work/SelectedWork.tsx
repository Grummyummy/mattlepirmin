import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { projects } from "@/content/projects";
import { Label } from "@/components/ui/Label";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { WorkList, type WorkItem } from "./WorkList";

type Props = { locale: Locale; t: Pick<Dictionary, "work" | "categories" | "caseStudy" | "common"> };

const pad = (n: number) => String(n).padStart(2, "0");

/** 02 — SELECTED WORK. A typographic index of projects; data from content/projects.ts. */
export function SelectedWork({ locale, t }: Props) {
  const hasPlaceholders = projects.some((p) => p.placeholder);
  const items: WorkItem[] = projects.map((p, i) => ({
    slug: p.slug,
    href: `/${locale}/work/${p.slug}`,
    index: pad(i + 1),
    title: p.title[locale],
    category: t.categories[p.category],
    year: p.year,
    summary: p.summary?.[locale] ?? null,
    placeholder: p.placeholder,
    cover: p.cover,
  }));

  return (
    <section id="work" data-section aria-labelledby="work-title" className="container-page pb-(--spacing-section)">
      <SectionHeader index="02" label={t.work.label} meta={`${pad(projects.length)} ${t.work.count}`} />

      <div className="grid-editorial mt-12 gap-y-8 md:mt-16">
        <RevealText as="h2" id="work-title" text={t.work.title} className="col-span-4 block text-display md:col-span-8" />
        <div className="col-span-4 flex flex-col justify-end gap-4 md:col-span-3 md:col-start-10">
          <Reveal as="p" delay={200} className="text-muted">{t.work.intro}</Reveal>
          {hasPlaceholders ? (
            <Reveal delay={300}>
              <Label tone="accent">✳ {t.work.placeholderNote}</Label>
            </Reveal>
          ) : null}
        </div>
      </div>

      <Reveal delay={150} className="mt-20 md:mt-28">
        {/* Column heads — desktop only */}
        <div aria-hidden className="hidden grid-cols-[4rem_minmax(0,1fr)_12rem_2rem] gap-x-6 pb-3 md:pointer-fine:grid lg:grid-cols-[4rem_minmax(0,1fr)_15rem_4rem_2rem]">
          <Label>{t.work.head.index}</Label>
          <Label>{t.work.head.project}</Label>
          <Label>{t.work.head.category}</Label>
          <Label className="hidden lg:block">{t.work.head.year}</Label>
        </div>
        <WorkList
          items={items}
          locale={locale}
          labels={{
            view: t.work.view,
            expand: t.work.expand,
            descPlaceholder: t.work.descPlaceholder,
            placeholder: t.common.placeholder,
            mediaPlaceholder: t.caseStudy.mediaPlaceholder,
          }}
        />
      </Reveal>
    </section>
  );
}
