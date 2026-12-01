import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, localeTags, locales } from "@/lib/i18n/config";
import { legalDraft, imprint } from "@/content/legal";
import { LegalDocument } from "@/components/sections/LegalDocument";

export async function generateMetadata({ params }: PageProps<"/[locale]/impressum">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  return {
    title: imprint[locale].title,
    alternates: {
      canonical: `/${locale}/impressum`,
      languages: Object.fromEntries(locales.map((l) => [localeTags[l].html, `/${l}/impressum`])),
    },
    robots: legalDraft ? { index: false, follow: true } : undefined,
  };
}

export default async function Page({ params }: PageProps<"/[locale]/impressum">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return <LegalDocument page={imprint[locale]} draft={legalDraft} />;
}
