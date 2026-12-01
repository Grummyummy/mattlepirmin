import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, localeTags, locales } from "@/lib/i18n/config";
import { legalDraft, privacy } from "@/content/legal";
import { LegalDocument } from "@/components/sections/LegalDocument";

export async function generateMetadata({ params }: PageProps<"/[locale]/datenschutz">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  return {
    title: privacy[locale].title,
    alternates: {
      canonical: `/${locale}/datenschutz`,
      languages: Object.fromEntries(locales.map((l) => [localeTags[l].html, `/${l}/datenschutz`])),
    },
    robots: legalDraft ? { index: false, follow: true } : undefined,
  };
}

export default async function Page({ params }: PageProps<"/[locale]/datenschutz">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return <LegalDocument page={privacy[locale]} draft={legalDraft} />;
}
