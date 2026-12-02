import type { Localized } from "./projects";

/**
 * MY JOURNEY — milestones, oldest first. Data only.
 *
 * RULE: only real, confirmed events. Unknown dates stay `null` and render as "date follows".
 * A milestone with `title: null` renders as a marked placeholder slot.
 * Confirmed so far: Pirmin is in the 3rd year of the Interactive Media Designer EFZ apprenticeship
 * (which implies the apprenticeship start — its date is still unknown).
 */
export type Milestone = {
  id: string;
  /** e.g. "2023" or "Aug 2023". null → "date follows" */
  period: Localized | null;
  title: Localized | null;
  body: Localized | null;
  /** The present moment — highlighted on the timeline. */
  current?: boolean;
};

export const journey: Milestone[] = [
  {
    id: "apprenticeship-start",
    period: null,
    title: {
      de: "Beginn der Lehre als Interactive Media Designer EFZ",
      en: "Started my apprenticeship as an Interactive Media Designer (EFZ)",
    },
    body: null,
  },
  { id: "more", period: null, title: null, body: null },
  {
    id: "now",
    period: null,
    title: {
      de: "Drittes Lehrjahr als Interactive Media Designer EFZ",
      en: "Third year of my apprenticeship as an Interactive Media Designer (EFZ)",
    },
    body: null,
    current: true,
  },
];
