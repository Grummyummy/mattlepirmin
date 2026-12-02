# PIRMIN MATTLE — Portfolio

Personal portfolio of Pirmin Mattle. Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · React Three Fiber · Lenis.
German and English throughout (`/de`, `/en`).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (also type-checks)
npm run typecheck
```

Node 20+ recommended.

## Where things live

| What | Where |
|---|---|
| **Personal & contact data** (email, location, time zone, socials, optional brand mark) | `content/site.ts` |
| **Projects** (titles, texts, images, case studies) | `content/projects.ts` |
| **My Journey** milestones | `content/journey.ts` |
| **Discipline preview images** (About section hover/tap) | `content/disciplines.ts` |
| **About Me page** (`/de/about`, `/en/about`) | `app/[locale]/about/page.tsx`, texts under `aboutPage` in the dictionaries |
| **Imprint & privacy** (drafts) | `content/legal.ts` |
| **All interface text, both languages** | `lib/i18n/dictionaries/de.ts` and `en.ts` |
| Design tokens — palette, type scale, motion, **dark/light theme tokens** | `app/globals.css` |
| Theme logic (saved choice, OS default, switch animation) | `lib/theme.ts`, `lib/theme-script.ts` |
| Full-screen menu | `components/layout/MenuOverlay.tsx` |
| Loading screen | `components/motion/Loader.tsx` |
| Hero 3D sculpture | `components/hero/scene/` |
| Custom cursor | `components/cursor/CustomCursor.tsx` |
| Scroll, reveals, parallax, scroll progress (`data-progress`) | `components/motion/` |
| Design-system reference page (not indexed) | `/en/foundation` |

## Before launch — checklist

Everything unverified is visibly marked as **Placeholder / Platzhalter** on the site.

- [ ] `content/site.ts` — confirm email, location, time zone; set `verified: true`. Add social links.
- [ ] `content/projects.ts` — replace placeholder projects (see below).
- [ ] `content/journey.ts` — real milestones and dates (apprenticeship start, etc.).
- [ ] `lib/i18n/dictionaries/*` — `about.bioPlaceholder`, tools, and the “Currently” rows (learning / off screen): replace with real content.
- [ ] Confirm the copy written for v2: intro, tagline, quote (`quote.text`, original and unattributed).
- [ ] Location: if Switzerland → language tag `de-CH` in `lib/i18n/config.ts`, Swiss spelling (ss instead of ß), Swiss legal texts.
- [ ] Add a portrait in `components/sections/About.tsx` and `app/[locale]/about/page.tsx` (currently placeholder frames; the liquid hover works on any image).
- [ ] About Me page: fill the six chapters with real content and photos, then remove `robots: noindex` in `app/[locale]/about/page.tsx` and add `/about` to `app/sitemap.ts`.
- [ ] `content/disciplines.ts` — one image of Pirmin's own work per discipline.
- [ ] `content/legal.ts` — fill every `[bracket]`, have it checked, then set `legalDraft = false`.
- [ ] Optional: set `NEXT_PUBLIC_SITE_URL` (otherwise Vercel's production domain is used for canonical, OG and sitemap URLs).
- [ ] Optionally delete `app/[locale]/foundation/` (internal style guide).

## Adding a real project

1. Put images/videos in `public/work/<slug>/`.
2. In `content/projects.ts`, replace a `slot(...)` entry with a full object:

```ts
{
  slug: "my-project",
  placeholder: false,
  title: { de: "Mein Projekt", en: "My Project" },
  category: "web",                // web | uiux | branding | graphic | photography | video | exploration
  year: "2026",
  role: { de: "Konzept & Gestaltung", en: "Concept & design" },
  disciplines: { de: ["Webdesign"], en: ["Web design"] },
  summary: { de: "…", en: "…" },
  cover: { kind: "image", src: "/work/my-project/cover.jpg", ratio: "16/10", alt: { de: "…", en: "…" } },
  story: { context: { de: "…", en: "…" }, objective: null, contribution: null, process: null, decisions: null, result: null },
  gallery: [{ kind: "video", src: "/work/my-project/clip.mp4", poster: "/work/my-project/clip.jpg", ratio: "16/9", alt: { de: "…", en: "…" } }],
  tools: ["Figma", "Photoshop"],
}
```

Any field left `null` renders as a placeholder. Real projects (placeholder `false`) are automatically indexed and listed in the sitemap.
The order of the array is the order on the site (numbered list in “Selected work”).

## Adding a journey milestone

Edit `content/journey.ts` (oldest first). Only real events; an unknown date stays `null` and shows “date follows”.

## Site structure

Hero → Intro → Selected work → Quote → My Journey → About me → Contact. Section numbers in the headers match the menu (01 Home · 02 Work · 03 My Journey · 04 About me · 05 Contact); the quote is a pause, not a menu entry.

## Themes

Dark is the primary look; light is designed separately (not an inversion). First visit follows the OS setting; once a visitor switches, the choice is saved. Use the semantic tokens (`bg-bg`, `text-fg`, `text-muted`, `border-line`, `text-accent-fg`, …) — never raw palette colours in UI — and both themes keep working. `data-surface="inverse"` flips a block to the opposite theme (used by the quote).

## Principles

- **Never invent content.** No fake projects, clients, testimonials or personal details.
- Text is server-rendered and visible without JavaScript; 3D, cursor and motion are progressive enhancements.
- `prefers-reduced-motion` is respected everywhere (static sculpture, no smooth scroll, instant reveals, no loading screen).
- The loading screen only appears on the first home-page visit of a session and only tracks real loading (fonts, page, 3D code) — no artificial delay.
- Lighthouse (production build, Dec 2026, home): mobile 93–94 / 100 / 100 / 100, desktop 99 / 100 / 100 / 100.
- Hero: the chrome reacts to the cursor (swell, ripple on click), the name's letters lift away from it. Hidden easter egg: click the sculpture five times quickly.
- My Journey pins and scrolls sideways only where the whole frame fits (≥ 768 × 640 px, motion allowed); everywhere else it is a native swipe track.
- No analytics, no tracking cookies, fonts self-hosted. Browser storage: `NEXT_LOCALE` cookie, `pm-theme` (localStorage), `pm-loaded` (sessionStorage). If that changes, update `content/legal.ts`.
