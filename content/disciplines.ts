import type { Media } from "./projects";

/**
 * DISCIPLINE PREVIEWS — the image that appears when hovering (or tapping) a discipline in "About".
 * Same order as `about.disciplineList` in the dictionaries.
 *
 * RULE: only Pirmin's own work. `null` → a clearly labelled placeholder (never stock imagery).
 * Example: { kind: "image", src: "/work/my-project/cover.jpg", ratio: "4/5", alt: { de: "…", en: "…" } }
 */
export const disciplineMedia: (Media | null)[] = [
  null, // Web design
  null, // UI/UX design
  null, // Graphic design
  null, // Branding & visual identity
  null, // Photography
  null, // Videography & editing
  null, // Digital media
  null, // Visual storytelling
];

/** Placeholder tones, cycled — so each discipline still reads differently before real images exist. */
export const disciplineTones = ["chrome", "lime", "concrete", "bone"] as const;
