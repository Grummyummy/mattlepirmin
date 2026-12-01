import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { projects, type Project } from "@/content/projects";
import { Label } from "@/components/ui/Label";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { MediaFrame } from "./MediaFrame";

type Props = { locale: Locale; t: Pick<Dictionary, "work" | "categories" | "caseStudy" | "common"> };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Editorial placement — a composed sequence, not a uniform grid. Presentation lives here;
 * project data stays in content/projects.ts. Cycles if more projects are added.
 */
const placements = [
  { col: "md:col-start-1 md:col-span-8", offset: "", parallax: "0" },
  { col: "md:col-start-9 md:col-span-4", offset: "md:mt-[40vh]", parallax: "0.08" },
  { col: "md:col-start-2 md:col-span-5", offset: "md:-mt-[12vh]", parallax: "0.04" },
  { col: "md:col-start-7 md:col-span-6", offset: "md:mt-[22vh]", parallax: "0.1" },
  { col: "md:col-start-1 md:col-span-12", offset: "md:mt-[10vh]", parallax: "0" },
];

function ProjectPreview({ project, i, locale, t }: { project: Project; i: number } & Props) {
  const p = placements[i % placements.length];
  const title = project.title[locale];
  return (
    <article className={`col-span-4 ${p.col} ${p.offset}`} data-parallax={p.parallax === "0" ? undefined : p.parallax}>
      <Link
        href={`/${locale}/work/${project.slug}`}
        data-cursor="view"
        aria-label={`${title} — ${t.work.view}`}
        className="group/proj block"
      >
        <Reveal variant="clip" className="overflow-hidden">
          <div className="transition-transform duration-[1200ms] ease-(--ease-out-expo) group-hover/proj:scale-[1.035]">
            <MediaFrame
              media={project.cover}
              locale={locale}
              placeholderLabel={t.caseStudy.mediaPlaceholder}
              index={pad(i + 1)}
              sizes="(min-width: 768px) 66vw, 100vw"
            />
          </div>
        </Reveal>

        <Reveal delay={120} className="mt-4 grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 border-t hairline pt-3">
          <Label tone="accent">{pad(i + 1)}</Label>
          <h3 className="font-display text-title">
            <span className="relative">
              {title}
              <span
                aria-hidden
                className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-current transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-hover/proj:scale-x-100"
              />
            </span>
          </h3>
          <Label className="text-right">
            {t.categories[project.category]}
            {project.year ? ` — ${project.year}` : ""}
          </Label>
          {project.placeholder ? <Label className="col-start-2 mt-1">{t.common.placeholder}</Label> : null}
          {project.summary ? <p className="col-start-2 mt-2 max-w-[44ch] text-concrete-light">{project.summary[locale]}</p> : null}
        </Reveal>
      </Link>
    </article>
  );
}

export function SelectedWork({ locale, t }: Props) {
  const hasPlaceholders = projects.some((p) => p.placeholder);
  return (
    <section id="work" data-section aria-labelledby="work-title" className="container-page pb-(--spacing-section)">
      <SectionHeader index="01" label={t.work.label} meta={`${pad(projects.length)} ${t.work.count}`} />

      <div className="grid-editorial mt-12 gap-y-8 md:mt-16">
        <RevealText as="h2" id="work-title" text={t.work.title} className="col-span-4 block text-display md:col-span-8" />
        <div className="col-span-4 flex flex-col justify-end gap-4 md:col-span-3 md:col-start-10">
          <Reveal as="p" delay={200} className="text-concrete-light">{t.work.intro}</Reveal>
          {hasPlaceholders ? (
            <Reveal delay={300}>
              <Label tone="accent">✳ {t.work.placeholderNote}</Label>
            </Reveal>
          ) : null}
        </div>
      </div>

      <div className="grid-editorial mt-20 gap-y-20 md:mt-28 md:gap-y-12">
        {projects.map((project, i) => (
          <ProjectPreview key={project.slug} project={project} i={i} locale={locale} t={t} />
        ))}
      </div>
    </section>
  );
}
