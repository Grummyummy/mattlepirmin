import type { MetadataRoute } from "next";
import { localeTags, locales } from "@/lib/i18n/config";
import { projects } from "@/content/projects";
import { legalDraft } from "@/content/legal";
import { siteUrl } from "@/content/site";

/** Every public page in both languages, with hreflang alternates. Placeholder/draft pages are left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    ...projects.filter((p) => !p.placeholder).map((p) => `/work/${p.slug}`),
    ...(legalDraft ? [] : ["/impressum", "/datenschutz"]),
  ];
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${siteUrl}/${locale}${path}`,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.6,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [localeTags[l].html, `${siteUrl}/${l}${path}`])),
      },
    })),
  );
}
