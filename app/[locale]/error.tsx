"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { defaultLocale, hasLocale } from "@/lib/i18n/config";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";

// Client boundary: dictionaries are server-only, so the two strings live here.
const copy = {
  de: { title: "Etwas ist schiefgelaufen.", body: "Ein unerwarteter Fehler ist aufgetreten. Versuch es nochmal oder geh zurück zum Anfang.", retry: "Nochmal versuchen", home: "Zurück zum Anfang" },
  en: { title: "Something broke.", body: "An unexpected error occurred. Try again, or head back to the start.", retry: "Try again", home: "Back to the start" },
};

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const seg = usePathname().split("/")[1] ?? "";
  const locale = hasLocale(seg) ? seg : defaultLocale;
  const t = copy[locale];
  useEffect(() => console.error(error), [error]);
  return (
    <section className="container-page flex min-h-svh flex-col justify-end pb-16 pt-(--spacing-nav)">
      <Label tone="accent">Error{error.digest ? ` — ${error.digest}` : ""}</Label>
      <h1 className="mt-6 max-w-[14ch] text-display">{t.title}</h1>
      <p className="mt-8 max-w-[44ch] text-lead text-concrete-light">{t.body}</p>
      <div className="mt-12 flex flex-wrap gap-4">
        <Button onClick={reset}>{t.retry}</Button>
        <Button variant="outline" href={`/${locale}`}>{t.home}</Button>
      </div>
    </section>
  );
}
