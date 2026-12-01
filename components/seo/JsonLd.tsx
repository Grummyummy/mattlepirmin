import type { Locale } from "@/lib/i18n/config";
import { localeTags } from "@/lib/i18n/config";
import { site, siteUrl } from "@/content/site";

/** Structured data: only facts that are verified (name, URL, the positioning line from the brief). */
export function JsonLd({ locale, description }: { locale: Locale; description: string }) {
  const sameAs = site.socials.map((s) => s.href);
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: site.name,
        url: `${siteUrl}/${locale}`,
        description,
        ...(site.email.verified ? { email: `mailto:${site.email.value}` } : {}),
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: site.name,
        inLanguage: localeTags[locale].html,
        author: { "@id": `${siteUrl}/#person` },
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
