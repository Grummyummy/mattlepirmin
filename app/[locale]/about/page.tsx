import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, localeTags, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import type { Media } from "@/content/projects";
import { MediaFrame } from "@/components/work/MediaFrame";
import { Label } from "@/components/ui/Label";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { Portrait } from "@/components/sections/Portrait";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getDictionary(locale);
  const p = t.aboutPage;
  return {
    title: p.metaTitle,
    description: p.description,
    alternates: {
      canonical: `/${locale}/about`,
      languages: Object.fromEntries(locales.map((l) => [localeTags[l].html, `/${l}/about`])),
    },
    openGraph: { title: p.metaTitle, description: p.description, url: `/${locale}/about`, locale: localeTags[locale].og },
    // Mostly placeholders for now — stays out of search results until Pirmin's own content is in.
    robots: { index: false, follow: true },
  };
}

const photo = (ratio: string, tone: Extract<Media, { kind: "placeholder" }>["tone"]): Media => ({ kind: "placeholder", ratio, tone });

/** One chapter row: number + label on the left, content on the right (like the case studies). */
function Chapter({ n, label, id, children }: { n: string; label: string; id: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid-editorial gap-y-8 border-t hairline pt-6">
      <div className="col-span-4 flex gap-3 md:col-span-3">
        <Label tone="accent">{n}</Label>
        <h2 id={id} className="label text-fg">
          {label}
        </h2>
      </div>
      <div className="col-span-4 md:col-span-9">{children}</div>
    </section>
  );
}

/**
 * ABOUT ME — the longer, more personal version. Editorial and relaxed rather than a CV:
 * asymmetric photo compositions, small interactive details (tilted snapshots straighten on hover,
 * the liquid portrait from the home page). Only verified facts; everything else is a marked placeholder.
 */
export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const t = await getDictionary(locale);
  const a = t.about;
  const p = t.aboutPage;
  const ph = p.placeholders;
  const placeholderLine = (text: string) => (
    <p className="max-w-[46ch] text-muted">
      <Label as="span">{t.common.placeholder}</Label> — {text}
    </p>
  );

  return (
    <article className="pt-[calc(var(--spacing-nav)+6vh)]">
      {/* Opening — name-sized title, portrait set off to the side */}
      <header className="container-page">
        <Link href={`/${locale}#about`} className="label text-muted transition-colors hover:text-accent-fg">
          ← {p.back}
        </Link>
        <div className="grid-editorial mt-10 gap-y-12">
          <div className="col-span-4 md:col-span-7">
            <Reveal>
              <Label tone="accent">✳ {p.eyebrow}</Label>
            </Reveal>
            <RevealText as="h1" text={p.title} className="mt-6 block text-mega" />
          </div>
          <div className="col-span-3 col-start-2 md:col-span-4 md:col-start-9 md:mt-[12vh]" data-parallax="0.05">
            <Portrait hello={a.hello}>
              <MediaFrame media={photo("4/5", "concrete")} locale={locale} placeholderLabel={a.portrait} />
            </Portrait>
          </div>
        </div>
      </header>

      <div className="container-page mt-(--spacing-section) grid gap-y-(--spacing-section) pb-(--spacing-section)">
        {/* 01 — Introduction: Pirmin's own words, the longer version still to come */}
        <Chapter n="01" label={p.chapters.intro} id="about-intro">
          <Reveal as="p" className="max-w-[30ch] font-display text-[clamp(1.6rem,3.4vw,3.25rem)] leading-[1.08] tracking-[-0.035em]">
            {a.bio}
          </Reveal>
          <Reveal delay={150} className="mt-8">
            {placeholderLine(ph.intro)}
          </Reveal>
        </Chapter>

        {/* 02 — Background: the one confirmed fact, plus room for more */}
        <Chapter n="02" label={p.chapters.background} id="about-background">
          <div className="grid gap-y-10 md:grid-cols-9 md:gap-x-(--spacing-gutter)">
            <Reveal as="dl" className="md:col-span-5">
              <div>
                <Label as="dt">{p.backgroundLabel}</Label>
                <dd className="mt-3 border-b hairline pb-4 font-display text-title">{a.apprenticeshipValue}</dd>
                <dd className="mt-6">{placeholderLine(ph.background)}</dd>
              </div>
            </Reveal>
            <div className="md:col-span-3 md:col-start-7 md:-mt-16" data-parallax="0.08">
              <Reveal variant="clip">
                <MediaFrame media={photo("3/4", "chrome")} locale={locale} placeholderLabel={ph.photo} />
              </Reveal>
            </div>
          </div>
        </Chapter>

        {/* 03 — Hobbies: loose snapshots, slightly tilted — they straighten up when you look at them */}
        <Chapter n="03" label={p.chapters.hobbies} id="about-hobbies">
          {placeholderLine(ph.hobbies)}
          <ul className="mt-10 grid grid-cols-2 gap-(--spacing-gutter) md:grid-cols-3">
            {[
              { r: "-rotate-3", tone: "bone" as const, ratio: "4/5", offset: "" },
              { r: "rotate-2", tone: "lime" as const, ratio: "1/1", offset: "md:mt-16" },
              { r: "-rotate-1", tone: "concrete" as const, ratio: "4/5", offset: "max-md:col-span-2 max-md:w-2/3 max-md:justify-self-center md:mt-6" },
            ].map((c, i) => (
              <Reveal as="li" key={i} delay={i * 90} className={c.offset}>
                <div
                  className={`${c.r} bg-bg-2 p-2 pb-8 shadow-[0_1px_0_var(--line)] transition-transform duration-(--duration-slow) ease-(--ease-out-expo) hover:-translate-y-2 hover:rotate-0 motion-reduce:transition-none`}
                >
                  <MediaFrame media={photo(c.ratio, c.tone)} locale={locale} placeholderLabel={ph.photo} />
                </div>
              </Reveal>
            ))}
          </ul>
        </Chapter>

        {/* 04 — Inspiration: typographic, room for names, places, things */}
        <Chapter n="04" label={p.chapters.inspiration} id="about-inspiration">
          <Reveal as="ul" className="border-t hairline">
            {["01", "02", "03", "04"].map((n) => (
              <li key={n} className="group/insp flex items-baseline gap-5 border-b hairline py-4">
                <Label className="w-6 transition-colors group-hover/insp:text-accent-fg">{n}</Label>
                <span className="font-display text-title text-muted transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-hover/insp:translate-x-3">
                  — {t.common.placeholder}
                </span>
              </li>
            ))}
          </Reveal>
          <div className="mt-6">{placeholderLine(ph.inspiration)}</div>
        </Chapter>

        {/* 05 — Personal details: an asymmetric little collage */}
        <Chapter n="05" label={p.chapters.details} id="about-details">
          {placeholderLine(ph.details)}
          <div className="mt-10 grid grid-cols-6 gap-(--spacing-gutter) md:grid-cols-9">
            <div className="col-span-4 md:col-span-4" data-parallax="0.04">
              <Reveal variant="clip">
                <MediaFrame media={photo("3/2", "concrete")} locale={locale} placeholderLabel={ph.photo} />
              </Reveal>
            </div>
            <div className="col-span-2 mt-[30%] md:col-span-2" data-parallax="0.1">
              <Reveal variant="clip">
                <MediaFrame media={photo("2/3", "lime")} locale={locale} placeholderLabel={ph.photo} />
              </Reveal>
            </div>
            <div className="col-span-3 col-start-2 md:col-span-3 md:col-start-7 md:mt-[12%]" data-parallax="0.06">
              <Reveal variant="clip">
                <MediaFrame media={photo("1/1", "bone")} locale={locale} placeholderLabel={ph.photo} />
              </Reveal>
            </div>
          </div>
        </Chapter>

        {/* 06 — Currently */}
        <Chapter n="06" label={p.chapters.currently} id="about-currently">
          <Reveal as="dl" className="max-w-3xl border-t hairline">
            {[
              { label: a.apprenticeship, value: a.apprenticeshipValue },
              { label: a.learning, value: null },
              { label: a.offScreen, value: null },
            ].map((c) => (
              <div key={c.label} className="grid grid-cols-[minmax(0,10rem)_1fr] gap-x-6 border-b hairline py-4">
                <Label as="dt">{c.label}</Label>
                <dd className={c.value ? "text-fg" : "text-muted"}>{c.value ?? `— ${t.common.placeholder}, ${a.follows}`}</dd>
              </div>
            ))}
          </Reveal>
        </Chapter>
      </div>

      {/* Way back */}
      <div className="border-t hairline">
        <div className="container-page flex flex-wrap items-end justify-between gap-8 py-(--spacing-section)">
          <Link href={`/${locale}`} data-cursor="view" className="group/back block">
            <Label>← {p.back}</Label>
            <span className="mt-4 block font-display text-display transition-colors duration-(--duration-base) group-hover/back:text-accent-fg">
              {p.end}
            </span>
          </Link>
          <Link href={`/${locale}#contact`} className="label text-muted transition-colors hover:text-accent-fg">
            {p.contact} →
          </Link>
        </div>
      </div>
    </article>
  );
}
