# PIRMIN MATTLE® — Portfolio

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
| **Personal & contact data** (email, location, time zone, socials, ® mark) | `content/site.ts` |
| **Projects** (titles, texts, images, case studies) | `content/projects.ts` |
| **Imprint & privacy** (drafts) | `content/legal.ts` |
| **All interface text, both languages** | `lib/i18n/dictionaries/de.ts` and `en.ts` |
| Design tokens (colors, type scale, motion) | `app/globals.css` (`@theme` block) |
| Hero 3D sculpture | `components/hero/scene/` |
| Custom cursor | `components/cursor/CustomCursor.tsx` |
| Scroll, reveals, parallax | `components/motion/` |
| Experiments (Flow field, Lens, Repel) | `components/experiments/` |
| Design-system reference page (not indexed) | `/en/foundation` |

## Before launch — checklist

Everything unverified is visibly marked as **Placeholder / Platzhalter** on the site.

- [ ] `content/site.ts` — confirm email, location, time zone; set `verified: true`. Add social links.
- [ ] `content/site.ts` — keep `brandMark: "®"` only if the mark is registered; otherwise use `"✳"`.
- [ ] `content/projects.ts` — replace placeholder projects (see below).
- [ ] `lib/i18n/dictionaries/*` — `about.bioPlaceholder`, tools and timeline: replace with real content.
- [ ] Add a portrait in `components/sections/About.tsx` (currently a placeholder frame).
- [ ] `content/legal.ts` — fill every `[bracket]`, have it checked, then set `legalDraft = false`.
- [ ] Set `NEXT_PUBLIC_SITE_URL` in Vercel to the final domain (canonical, OG and sitemap URLs use it).
- [ ] Optionally delete `app/[locale]/foundation/` (internal style guide).

## Adding a real project

1. Put images/videos in `public/work/<slug>/`.
2. In `content/projects.ts`, replace a `slot(...)` entry with a full object:

```ts
{
  slug: "my-project",
  placeholder: false,
  title: { de: "Mein Projekt", en: "My Project" },
  category: "digital",            // digital | visual | photography | video | development | experiments
  year: "2026",
  role: { de: "Design & Entwicklung", en: "Design & development" },
  disciplines: { de: ["Webdesign"], en: ["Web design"] },
  summary: { de: "…", en: "…" },
  cover: { kind: "image", src: "/work/my-project/cover.jpg", ratio: "16/10", alt: { de: "…", en: "…" } },
  story: { context: { de: "…", en: "…" }, objective: null, process: null, decisions: null, result: null },
  gallery: [{ kind: "video", src: "/work/my-project/clip.mp4", poster: "/work/my-project/clip.jpg", ratio: "16/9", alt: { de: "…", en: "…" } }],
  tech: ["Figma", "Next.js"],
}
```

Any field left `null` renders as a placeholder. Real projects (placeholder `false`) are automatically indexed and listed in the sitemap.
The order of the array is the order on the site; the editorial layout (sizes, offsets) is assigned by position.

## Principles

- **Never invent content.** No fake projects, clients, testimonials or personal details.
- Text is server-rendered and visible without JavaScript; 3D, cursor and motion are progressive enhancements.
- `prefers-reduced-motion` is respected everywhere (static sculpture, no smooth scroll, instant reveals, still experiments).
- No analytics, no tracking cookies, fonts self-hosted. If that changes, update `content/legal.ts`.
