export const locales = ["de", "en"] as const;
export type Locale = (typeof locales)[number];

/** German first: the site is based in a German-speaking country. */
export const defaultLocale: Locale = "de";

/** Cookie that remembers an explicit language choice (set by the switcher, read by the proxy). */
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** BCP 47 tags for <html lang>, Open Graph and hreflang. */
export const localeTags: Record<Locale, { html: string; og: string }> = {
  de: { html: "de-AT", og: "de_AT" },
  en: { html: "en", og: "en_US" },
};

/** Language-switch labels, each written in its own language (read by screen readers in that language). */
export const localeSwitchLabels: Record<Locale, string> = {
  de: "Auf Deutsch wechseln",
  en: "Switch to English",
};
