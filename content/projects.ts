import type { Locale } from "@/lib/i18n/config";

/**
 * PROJECTS — data only, no presentation.
 *
 * To add a real project: copy an entry, set `placeholder: false`, fill both languages,
 * put images/videos in /public/work/<slug>/ and reference them in `cover` / `gallery`.
 * Order in this array = order on the site.
 *
 * RULE: never invent project content. Unknown fields stay `null` and render as placeholders.
 */

export type Localized<T = string> = Record<Locale, T>;

export type CategoryKey = "web" | "uiux" | "branding" | "graphic" | "photography" | "video" | "exploration";

export type Media =
  | { kind: "placeholder"; ratio: string; tone: "chrome" | "lime" | "concrete" | "bone" }
  | { kind: "image"; src: string; ratio: string; alt: Localized }
  | { kind: "video"; src: string; poster: string; ratio: string; alt: Localized };

export type Project = {
  slug: string;
  placeholder: boolean;
  title: Localized;
  category: CategoryKey;
  year: string | null;
  role: Localized | null;
  disciplines: Localized<string[]> | null;
  summary: Localized | null;
  cover: Media;
  /** Case-study chapters. `null` → placeholder text. */
  story: {
    context: Localized | null;
    objective: Localized | null;
    /** What Pirmin did himself — essential, since many projects are team or school work. */
    contribution: Localized | null;
    process: Localized | null;
    decisions: Localized | null;
    result: Localized | null;
  };
  gallery: Media[];
  /** Design tools used, e.g. "Figma", "Photoshop", "Premiere Pro". */
  tools: string[];
};

const emptyStory = { context: null, objective: null, contribution: null, process: null, decisions: null, result: null };

const slot = (n: number, category: CategoryKey, cover: Media, gallery: Media[]): Project => ({
  slug: `project-${String(n).padStart(2, "0")}`,
  placeholder: true,
  title: { de: `Projekt ${String(n).padStart(2, "0")}`, en: `Project ${String(n).padStart(2, "0")}` },
  category,
  year: null,
  role: null,
  disciplines: null,
  summary: null,
  cover,
  story: emptyStory,
  gallery,
  tools: [],
});

export const projects: Project[] = [
  slot(1, "web", { kind: "placeholder", ratio: "16/10", tone: "chrome" }, [
    { kind: "placeholder", ratio: "16/9", tone: "concrete" },
    { kind: "placeholder", ratio: "4/5", tone: "chrome" },
    { kind: "placeholder", ratio: "4/5", tone: "bone" },
  ]),
  slot(2, "branding", { kind: "placeholder", ratio: "4/5", tone: "lime" }, [
    { kind: "placeholder", ratio: "1/1", tone: "bone" },
    { kind: "placeholder", ratio: "1/1", tone: "lime" },
    { kind: "placeholder", ratio: "16/9", tone: "concrete" },
  ]),
  slot(3, "photography", { kind: "placeholder", ratio: "3/4", tone: "concrete" }, [
    { kind: "placeholder", ratio: "3/2", tone: "concrete" },
    { kind: "placeholder", ratio: "2/3", tone: "chrome" },
    { kind: "placeholder", ratio: "2/3", tone: "concrete" },
  ]),
  slot(4, "video", { kind: "placeholder", ratio: "16/9", tone: "bone" }, [
    { kind: "placeholder", ratio: "21/9", tone: "chrome" },
    { kind: "placeholder", ratio: "16/9", tone: "concrete" },
  ]),
  slot(5, "graphic", { kind: "placeholder", ratio: "21/9", tone: "chrome" }, [
    { kind: "placeholder", ratio: "16/10", tone: "concrete" },
    { kind: "placeholder", ratio: "16/10", tone: "lime" },
  ]),
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const nextProject = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};
