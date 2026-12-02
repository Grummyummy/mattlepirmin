import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Wordmark } from "@/components/ui/Wordmark";
import { HeroFallback } from "@/components/hero/HeroFallback";

/** Internal design-system reference. Not linked, not indexed. Remove before launch or keep as a living style guide. */
export const metadata: Metadata = { title: "Foundation", robots: { index: false, follow: false } };

const colors = [
  { name: "Obsidian", hex: "#101010", cls: "bg-obsidian border border-line" },
  { name: "Warm White", hex: "#F0EFEA", cls: "bg-bone border border-line" },
  { name: "Electric Lime", hex: "#B8F34A", cls: "bg-lime" },
  { name: "Concrete", hex: "#777777", cls: "bg-concrete" },
  { name: "Theme · bg", hex: "var(--bg)", cls: "bg-bg border border-line" },
  { name: "Theme · fg", hex: "var(--fg)", cls: "bg-fg" },
  { name: "Theme · muted (small text)", hex: "var(--muted)", cls: "bg-muted" },
  { name: "Theme · accent text", hex: "var(--accent-fg)", cls: "bg-accent-fg" },
]

const type = [
  { token: "text-mega", sample: "Mattle.", note: "Space Grotesk 500 · clamp 4→17rem · −0.065em" },
  { token: "text-display", sample: "Curiosity drives creation.", note: "Space Grotesk 500 · clamp 3→9.5rem" },
  { token: "text-headline", sample: "Selected work.", note: "Space Grotesk 500 · clamp 2.25→5.5rem" },
  { token: "text-title", sample: "Designing things. Building experiences.", note: "Space Grotesk · clamp 1.5→2.5rem" },
  { token: "text-lead", sample: "An independent creative exploring the intersection of digital design, technology and visual storytelling.", note: "Manrope · clamp 1.125→1.4rem" },
  { token: "body", sample: "Body copy sits in Manrope at 16px with generous leading, used sparingly next to large display type.", note: "Manrope 400 · 1rem" },
  { token: "label", sample: "01 / Metadata — 2026", note: "IBM Plex Mono · 11px · +0.12em · uppercase" },
];

export default function Foundation() {
  return (
    <div className="pt-(--spacing-nav)">
      <section className="container-page py-20">
        <SectionHeader index="00" label="Foundation" meta="Phase 02" />
        <h1 className="mt-12 text-display">Design system.</h1>
      </section>

      <section className="container-page pb-24" aria-labelledby="f-color">
        <SectionHeader index="A" label="Color" />
        <h2 id="f-color" className="sr-only">Color</h2>
        <div className="mt-8 grid grid-cols-2 gap-px md:grid-cols-8">
          {colors.map((c) => (
            <div key={c.hex}>
              <div className={`aspect-[3/4] ${c.cls}`} />
              <p className="mt-3 text-sm">{c.name}</p>
              <Label>{c.hex}</Label>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pb-24" aria-labelledby="f-type">
        <SectionHeader index="B" label="Typography" />
        <h2 id="f-type" className="sr-only">Typography</h2>
        <div className="mt-8 divide-y divide-line">
          {type.map((t) => (
            <div key={t.token} className="grid-editorial gap-y-3 py-8">
              <div className="col-span-4 md:col-span-3">
                <Label tone="accent">{t.token}</Label>
                <Label as="p" className="mt-2">{t.note}</Label>
              </div>
              <p className={`col-span-4 md:col-span-9 ${t.token === "body" ? "" : t.token === "label" ? "label" : `${t.token} font-display`}`}>
                {t.sample}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pb-24" aria-labelledby="f-ui">
        <SectionHeader index="C" label="Interactive" />
        <h2 id="f-ui" className="sr-only">Interactive</h2>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <Button>Solid button</Button>
          <Button variant="outline">Outline button</Button>
          <Button variant="text" href="#f-ui">Text link</Button>
          <Button variant="outline" href="https://example.com" external externalLabel="opens in a new tab">External</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <section className="container-page pb-24" aria-labelledby="f-fallback">
        <SectionHeader index="E" label="Sculpture — no-WebGL fallback" />
        <h2 id="f-fallback" className="sr-only">Sculpture fallback</h2>
        <HeroFallback className="mt-10 h-[50vh] w-auto" />
      </section>

      <section className="container-page pb-24" aria-labelledby="f-cursor">
        <SectionHeader index="F" label="Cursor & motion" />
        <h2 id="f-cursor" className="sr-only">Cursor states</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div data-cursor="view" className="flex aspect-[4/3] items-end bg-bg-2 p-5">
            <Label>data-cursor=&quot;view&quot; — project preview</Label>
          </div>
          <div data-cursor="discover" className="flex aspect-[4/3] items-end bg-[linear-gradient(135deg,#2a2a28,#121212)] p-5">
            <Label>data-cursor=&quot;discover&quot; — image</Label>
          </div>
          <div className="flex aspect-[4/3] flex-col justify-between bg-bg-2 p-5">
            <Label>native — text input</Label>
            <input
              type="text"
              placeholder="Type here — native caret"
              className="border-b border-line-strong bg-transparent py-2 text-fg outline-none placeholder:text-faint focus:border-accent-fg"
            />
          </div>
        </div>
        <p className="mt-8 max-w-[60ch] text-muted">
          Plain text stays selectable — try selecting this sentence. Links like{" "}
          <a href="#f-cursor" className="underline decoration-line-strong underline-offset-4 hover:decoration-accent-fg">this one</a>{" "}
          open the ring; buttons above are magnetic.
        </p>
      </section>

      <section data-surface="inverse" className="py-24" aria-labelledby="f-light">
        <div className="container-page">
          <SectionHeader index="D" label="Light surface" />
          <h2 id="f-light" className="mt-10 text-headline">Contrast, on purpose.</h2>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Button>Solid button</Button>
            <Button variant="outline">Outline button</Button>
            <Button variant="text" href="#f-light">Text link</Button>
          </div>
          <p className="mt-16 text-[clamp(2.5rem,8vw,7rem)] leading-none"><Wordmark /></p>
        </div>
      </section>
    </div>
  );
}
