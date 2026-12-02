import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { Hero } from "@/components/hero/Hero";
import { Intro } from "@/components/sections/Intro";
import { SelectedWork } from "@/components/work/SelectedWork";
import { About } from "@/components/sections/About";
import { Quote } from "@/components/sections/Quote";
import { Journey } from "@/components/sections/Journey";
import { Contact } from "@/components/sections/Contact";
import { JsonLd } from "@/components/seo/JsonLd";

/** Home: one continuous story — hero → intro → work → quote → journey → about → contact. */
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const t = await getDictionary(locale);

  return (
    <>
      <JsonLd locale={locale} description={t.hero.positioning} />
      <Hero t={t} />
      <Intro t={t} />
      <SelectedWork locale={locale} t={t} />
      <Quote t={t} />
      <Journey locale={locale} t={t} />
      <About locale={locale} t={t} />
      <Contact locale={locale} t={t} />
    </>
  );
}
