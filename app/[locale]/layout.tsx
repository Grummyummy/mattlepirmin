import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Manrope, Space_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { hasLocale, localeTags, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { site, siteUrl } from "@/content/site";
import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { CustomCursor } from "@/components/cursor/CustomCursor";

// Self-hosted at build time by next/font — no request to Google from the visitor (GDPR).
const display = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-space-grotesk", display: "swap" });
const sans = Manrope({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-manrope", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap" });

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#101010",
  colorScheme: "dark",
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const { meta } = await getDictionary(locale);

  return {
    metadataBase: new URL(siteUrl),
    title: { default: meta.title, template: meta.titleTemplate },
    description: meta.description,
    applicationName: site.name,
    authors: [{ name: site.name }],
    alternates: {
      canonical: `/${locale}`,
      languages: { ...Object.fromEntries(locales.map((l) => [localeTags[l].html, `/${l}`])), "x-default": "/de" },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: meta.title,
      description: meta.description,
      locale: localeTags[locale].og,
      alternateLocale: locales.filter((l) => l !== locale).map((l) => localeTags[l].og),
      url: `/${locale}`,
    },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  return (
    <html lang={localeTags[locale].html} className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body id="top">
        <a
          href="#main"
          className="label fixed left-4 top-4 z-[100] -translate-y-[200%] bg-lime px-4 py-3 text-obsidian focus:translate-y-0"
        >
          {dict.a11y.skipToContent}
        </a>
        <MotionProvider>
          <Navigation locale={locale} nav={dict.nav} a11y={dict.a11y} />
          <main id="main">{children}</main>
          <Footer locale={locale} dict={dict} />
        </MotionProvider>
        <CustomCursor labels={dict.cursor} />
      </body>
    </html>
  );
}
