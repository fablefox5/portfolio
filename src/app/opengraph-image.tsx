import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { interSemiBold } from "@/lib/og-fonts";

export const alt = `${site.name}, ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Dark theme values from design-system/tokens.json.
const bg = "#161311";
const ink = "#f3ece4";
const inkMuted = "#b9ab9c";
const accent = "#eb9a5e";

/** bg ground, name in display, role in ink-muted, a thin accent rule. */
export default async function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 96,
        background: bg,
        fontFamily: "Inter",
      }}
    >
      <div style={{ width: 96, height: 4, background: accent, borderRadius: 2, marginBottom: 40 }} />
      <div style={{ fontSize: 96, lineHeight: 1.05, letterSpacing: "-0.03em", color: ink }}>{site.name}</div>
      <div style={{ fontSize: 40, marginTop: 24, color: inkMuted }}>{`${site.role} · ${site.location}`}</div>
    </div>,
    { ...size, fonts: [{ name: "Inter", data: await interSemiBold(), weight: 600, style: "normal" }] },
  );
}
