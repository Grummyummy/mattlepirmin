import { ImageResponse } from "next/og";
import { hasLocale, defaultLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { site } from "@/content/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Pirmin Mattle";

/** Social preview per language: the wordmark, the tagline, one lime accent. */
export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = hasLocale(raw) ? raw : defaultLocale;
  const t = await getDictionary(locale);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "radial-gradient(circle at 78% 30%, #2a2a28 0%, #101010 55%)",
          color: "#F0EFEA",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 4, color: "#9A9A96" }}>
          <div style={{ width: 12, height: 12, borderRadius: 12, background: "#B8F34A" }} />
          PORTFOLIO — INDEX
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 150, lineHeight: 0.9, letterSpacing: -8, fontWeight: 600 }}>Pirmin</div>
          <div style={{ display: "flex", fontSize: 150, lineHeight: 0.9, letterSpacing: -8, fontWeight: 600, paddingLeft: 150 }}>
            Mattle<span style={{ color: "#B8F34A" }}>.</span>
          </div>
          <div style={{ marginTop: 36, fontSize: 36, color: "#F0EFEA" }}>{t.hero.tagline}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, letterSpacing: 3, color: "#777777" }}>
          <span>{site.name.toUpperCase()}{site.brandMark}</span>
          <span>{locale.toUpperCase()}</span>
        </div>
      </div>
    ),
    size,
  );
}
