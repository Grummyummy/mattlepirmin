import type { Locale } from "@/lib/i18n/config";
import { localeTags } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { CopyButton, LocalTime } from "./ContactActions";

type Props = { locale: Locale; t: Pick<Dictionary, "contact" | "common" | "a11y"> };

/**
 * 05 — CONTACT. A casual invitation to talk to a real person — not a sales pitch: one big question,
 * one friendly line, one clear action, a few facts.
 * Only verified contact data is shown as fact; the rest is marked.
 */
export function Contact({ locale, t }: Props) {
  const c = t.contact;
  const email = site.email.value;

  return (
    <section id="contact" data-section aria-labelledby="contact-title" className="container-page pb-(--spacing-section) pt-(--spacing-section)">
      <SectionHeader index="05" label={c.label} />

      <Reveal as="p" className="mt-16">
        <Label tone="accent">✳ {c.eyebrow}</Label>
      </Reveal>
      <RevealText as="h2" id="contact-title" text={c.title} className="mt-6 block max-w-[14ch] text-mega" />
      <Reveal as="p" delay={150} className="mt-8 max-w-[38ch] text-lead text-muted md:mt-10">
        {c.body}
      </Reveal>

      <div className="grid-editorial mt-16 gap-y-12 md:mt-24">
        <Reveal delay={200} className="col-span-4 md:col-span-6">
          <Button href={`mailto:${email}`} className="h-16 px-8 text-lg">
            {c.cta}
          </Button>
        </Reveal>

        <Reveal delay={260} as="dl" className="col-span-4 grid gap-y-6 md:col-span-5 md:col-start-8">
          <div className="border-t hairline pt-3">
            <Label as="dt">{c.email}</Label>
            <dd className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4">
              <a href={`mailto:${email}`} className="font-display text-title transition-colors hover:text-accent-fg">
                {email}
              </a>
              <CopyButton value={email} label={c.copy} done={c.copied} />
              {!site.email.verified ? <Label className="basis-full">{t.common.placeholder} — {t.common.unverified}</Label> : null}
            </dd>
          </div>

          <div className="border-t hairline pt-3">
            <Label as="dt">{c.elsewhere}</Label>
            <dd className="mt-2">
              {site.socials.length ? (
                <ul className="flex flex-wrap gap-x-6 gap-y-2">
                  {site.socials.map((s) => (
                    <li key={s.href}>
                      <Button variant="text" href={s.href} external externalLabel={t.a11y.external}>
                        {s.label}
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-muted">— {c.socialsPlaceholder}</span>
              )}
            </dd>
          </div>

          {site.timeZone.verified ? (
            <div className="border-t hairline pt-3">
              <Label as="dt">{c.localTime}</Label>
              <dd className="mt-2 font-mono text-lg">
                <LocalTime timeZone={site.timeZone.value} locale={localeTags[locale].html} />
              </dd>
            </div>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
