import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { sections, site } from "@/content/site";
import { Label } from "@/components/ui/Label";
import { Wordmark } from "@/components/ui/Wordmark";

type Props = { locale: Locale; dict: Pick<Dictionary, "footer" | "a11y" | "nav"> };

const pad = (n: number) => String(n).padStart(2, "0");

/** Closing frame: index + oversized wordmark bleeding to the edges + technical metadata. */
export function Footer({ locale, dict }: Props) {
  const year = new Date().getFullYear();
  const range = year > site.startYear ? `${site.startYear}—${year}` : String(year);

  return (
    <footer className="relative overflow-hidden border-t hairline pt-12">
      <div className="container-page">
        <nav aria-label={dict.footer.index} className="grid-editorial gap-y-6">
          <Label as="p" className="col-span-4 md:col-span-3">{dict.footer.index}</Label>
          <ol className="col-span-4 grid grid-cols-2 gap-x-(--spacing-gutter) gap-y-2 md:col-span-6 md:col-start-7 md:grid-cols-4">
            {sections.map((s, i) => (
              <li key={s.id}>
                <Link href={`/${locale}#${s.id}`} className="group/f flex items-baseline gap-2 py-1">
                  <Label className="transition-colors group-hover/f:text-accent-fg">{pad(i + 1)}</Label>
                  <span className="text-sm">{dict.nav[s.key]}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <p aria-hidden className="mt-20 select-none text-[clamp(3rem,13.2vw,13.5rem)] leading-[0.8] text-fg">
          <Wordmark />
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t hairline py-6">
          <Label>© {range} {site.name} — {dict.footer.rights}</Label>
          <Label>{dict.footer.madeWith} ✳</Label>
          <Link href={`/${locale}/impressum`} className="label text-muted transition-colors hover:text-accent-fg">
            {dict.footer.imprint}
          </Link>
          <Link href={`/${locale}/datenschutz`} className="label text-muted transition-colors hover:text-accent-fg">
            {dict.footer.privacy}
          </Link>
          <a href="#top" className="label ml-auto text-muted transition-colors hover:text-accent-fg">
            {dict.a11y.backToTop} ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
