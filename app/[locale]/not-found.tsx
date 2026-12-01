import { locale as rootLocale } from "next/root-params";
import { defaultLocale, hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { Label } from "@/components/ui/Label";
import { Button } from "@/components/ui/Button";

export default async function NotFound() {
  const raw = await rootLocale();
  const locale = raw && hasLocale(raw) ? raw : defaultLocale;
  const t = await getDictionary(locale);
  return (
    <section className="container-page flex min-h-svh flex-col justify-end pb-16 pt-(--spacing-nav)">
      <Label tone="accent">404</Label>
      <h1 className="mt-6 max-w-[12ch] text-mega">{t.notFound.title}</h1>
      <p className="mt-8 max-w-[44ch] text-lead text-concrete-light">{t.notFound.body}</p>
      <div className="mt-12">
        <Button href={`/${locale}`}>{t.notFound.home}</Button>
      </div>
    </section>
  );
}
