/**
 * Personal and contact data — the single place for facts about Pirmin.
 *
 * RULE: only verified information goes here. Anything with `verified: false`
 * is rendered as a visible placeholder and must be confirmed by Pirmin before launch.
 */

export type Verifiable<T> = { value: T; verified: boolean };

export const site = {
  name: "Pirmin Mattle",
  /** Optional mark after the wordmark (e.g. "✳"). Empty = none. Use "®" only for a registered trademark. */
  brandMark: "",
  shortName: "PM",
  /** Taken from the current schirmin.com — not yet confirmed. */
  email: { value: "hello@pirminmattle.com", verified: false } satisfies Verifiable<string>,
  /** "Based in Austria" on the current site — not yet confirmed. */
  location: { value: "Austria", verified: false } satisfies Verifiable<string>,
  /** IANA time zone for the local-time readout. Hidden until verified. */
  timeZone: { value: "Europe/Vienna", verified: false } satisfies Verifiable<string>,
  /** Social profiles: add only confirmed URLs. */
  socials: [] as { label: string; href: string }[],
  startYear: 2026,
} as const;

/** Base URL for canonical / OG / hreflang. Domain-independent: set NEXT_PUBLIC_SITE_URL per environment. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

/** Menu entries → section ids. The Quote section is deliberately not a menu item. */
export const sections = [
  { id: "top", key: "home" },
  { id: "work", key: "work" },
  { id: "journey", key: "journey" },
  { id: "about", key: "about" },
  { id: "contact", key: "contact" },
] as const;
