import type { LegalPage } from "@/content/legal";
import { Label } from "@/components/ui/Label";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** Quiet, readable long-form layout for legal text — the one place the site deliberately stops performing. */
export function LegalDocument({ page, draft }: { page: LegalPage; draft: boolean }) {
  return (
    <article className="container-page pb-(--spacing-section) pt-[calc(var(--spacing-nav)+8vh)]">
      <SectionHeader index="§" label={page.title} />
      <h1 className="mt-10 text-display">{page.title}</h1>
      {draft ? (
        <p className="mt-8 border-l-2 border-lime pl-4">
          <Label tone="accent">{page.draftNote}</Label>
        </p>
      ) : null}
      <div className="mt-16 max-w-[68ch] divide-y divide-line border-y hairline">
        {page.blocks.map((b) => (
          <section key={b.heading} className="grid gap-3 py-8 md:grid-cols-[14rem_1fr] md:gap-8">
            <h2 className="label pt-1 text-concrete-light">{b.heading}</h2>
            <div className="space-y-2 text-bone/90">
              {b.body.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
