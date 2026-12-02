import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, localeTags, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getProject, nextProject, projects, type Project } from "@/content/projects";
import { MediaFrame } from "@/components/work/MediaFrame";
import { Label } from "@/components/ui/Label";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, RevealText } from "@/components/motion/Reveal";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => projects.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/work/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!hasLocale(locale) || !project) return {};
  const t = await getDictionary(locale);
  const title = project.title[locale];
  const description = project.summary?.[locale] ?? `${title} — ${t.categories[project.category]}`;
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/work/${slug}`,
      languages: Object.fromEntries(locales.map((l) => [localeTags[l].html, `/${l}/work/${slug}`])),
    },
    openGraph: { title, description, url: `/${locale}/work/${slug}`, locale: localeTags[locale].og },
    // Placeholder case studies stay out of search results until real content exists.
    robots: project.placeholder ? { index: false, follow: true } : undefined,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Gallery rhythm: alternating widths and offsets so a sequence of images reads like a spread. */
const galleryPlacement = [
  "md:col-span-12",
  "md:col-start-1 md:col-span-6",
  "md:col-start-8 md:col-span-5 md:mt-[18vh]",
  "md:col-start-3 md:col-span-8",
];

export default async function CaseStudy({ params }: PageProps<"/[locale]/work/[slug]">) {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!hasLocale(locale) || !project) notFound();
  const t = await getDictionary(locale);
  const cs = t.caseStudy;
  const index = pad(projects.indexOf(project) + 1);
  const next = nextProject(slug);

  const chapters: { key: keyof Project["story"]; label: string }[] = [
    { key: "context", label: cs.context },
    { key: "objective", label: cs.objective },
    { key: "contribution", label: cs.contribution },
    { key: "process", label: cs.process },
    { key: "decisions", label: cs.decisions },
    { key: "result", label: cs.result },
  ];

  const meta = [
    { label: cs.category, value: t.categories[project.category] },
    { label: cs.year, value: project.year },
    { label: cs.role, value: project.role?.[locale] ?? null },
    { label: cs.disciplines, value: project.disciplines?.[locale].join(", ") ?? null },
  ];

  return (
    <article className="pt-[calc(var(--spacing-nav)+6vh)]">
      {/* Title */}
      <header className="container-page">
        <div className="flex items-center gap-4">
          <Link href={`/${locale}#work`} className="label text-muted transition-colors hover:text-accent-fg">
            ← {cs.back}
          </Link>
          <Label className="ml-auto">
            {index} / {pad(projects.length)}
          </Label>
        </div>
        <RevealText as="h1" text={project.title[locale]} className="mt-10 block text-mega" />
        {project.placeholder ? (
          <Reveal delay={200} className="mt-6">
            <Label tone="accent">✳ {t.work.placeholderNote}</Label>
          </Reveal>
        ) : null}

        <Reveal delay={250} as="dl" className="mt-12 grid grid-cols-2 gap-x-(--spacing-gutter) gap-y-6 border-t hairline pt-5 md:grid-cols-4">
          {meta.map((m) => (
            <div key={m.label}>
              <Label as="dt">{m.label}</Label>
              <dd className="mt-2 text-fg">{m.value ?? <span className="text-muted">— {t.common.placeholder}</span>}</dd>
            </div>
          ))}
        </Reveal>
      </header>

      {/* Cover */}
      <Reveal variant="clip" className="mt-16 md:mt-24" data-cursor="discover">
        {/* Full-bleed but never taller than the screen — portrait covers get cropped, not stretched */}
        <MediaFrame media={project.cover} locale={locale} placeholderLabel={cs.mediaPlaceholder} index={index} priority className="max-h-[85svh] w-full" />
      </Reveal>

      {/* Story */}
      <section aria-labelledby="overview" className="container-page py-(--spacing-section)">
        <SectionHeader index="A" label={cs.overview} />
        <h2 id="overview" className="sr-only">{cs.overview}</h2>
        {project.summary ? (
          <Reveal as="p" className="mt-12 max-w-[30ch] font-display text-headline">{project.summary[locale]}</Reveal>
        ) : null}
        <div className="mt-16 divide-y divide-line border-y hairline">
          {chapters.map((c, i) => {
            const body = project.story[c.key]?.[locale];
            return (
              <Reveal key={c.key} className="grid-editorial gap-y-3 py-10">
                <div className="col-span-4 flex gap-3 md:col-span-3">
                  <Label tone="accent">{pad(i + 1)}</Label>
                  <h3 className="label">{c.label}</h3>
                </div>
                <p className={`col-span-4 md:col-span-7 md:col-start-5 ${body ? "text-lead" : "text-muted"}`}>
                  {body ?? cs.placeholderBody}
                </p>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Gallery */}
      {project.gallery.length ? (
        <section aria-labelledby="gallery" className="container-page pb-(--spacing-section)">
          <SectionHeader index="B" label={cs.gallery} />
          <h2 id="gallery" className="sr-only">{cs.gallery}</h2>
          <div className="grid-editorial mt-12 gap-y-10">
            {project.gallery.map((m, i) => (
              <Reveal
                key={i}
                variant="clip"
                className={`col-span-4 ${galleryPlacement[i % galleryPlacement.length]}`}
                data-cursor="discover"
              >
                <MediaFrame media={m} locale={locale} placeholderLabel={cs.mediaPlaceholder} sizes="(min-width: 768px) 60vw, 100vw" />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* Tech */}
      <section aria-labelledby="tools" className="container-page pb-(--spacing-section)">
        <SectionHeader index="C" label={cs.technologies} />
        <h2 id="tools" className="sr-only">{cs.technologies}</h2>
        {project.tools.length ? (
          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 font-display text-title">
            {project.tools.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-10 text-muted">— {t.common.placeholder}</p>
        )}
      </section>

      {/* Next */}
      <Link
        href={`/${locale}/work/${next.slug}`}
        data-cursor="view"
        className="group/next block border-t hairline py-(--spacing-section)"
      >
        <div className="container-page">
          <Label>{cs.next} →</Label>
          <p className="mt-6 font-display text-display transition-colors duration-(--duration-base) group-hover/next:text-accent-fg">
            {next.title[locale]}
          </p>
        </div>
      </Link>
    </article>
  );
}
