import { ImageResponse } from "next/og";
import { interSemiBold } from "@/lib/og-fonts";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

// Brand colors from design-system/tokens.json (dark theme accent and on-accent).
const accent = "#eb9a5e";
const onAccent = "#1b140f";

/** The "AG" monogram: on-accent on an accent rounded square. */
export default async function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: accent,
        color: onAccent,
        borderRadius: 10,
        fontSize: 16,
        letterSpacing: "-0.02em",
        fontFamily: "Inter",
      }}
    >
      AG
    </div>,
    { ...size, fonts: [{ name: "Inter", data: await interSemiBold(), weight: 600, style: "normal" }] },
  );
}
