import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT_CATALOG } from "../../assets/fonts";

const FAMILY_SAMPLES = Array.from(new Map(FONT_CATALOG.map((font) => [font.family, font])).values());

export const FontSpecimen: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b1020", color: "#f4f7fb", padding: 80, fontFamily: "Inter, sans-serif", justifyContent: "center" }}>
    <div style={{ fontSize: 20, letterSpacing: 7, color: "#8bb8ff", marginBottom: 34 }}>VIDEO_STUDIO · LOCAL FONT BUNDLE</div>
    {FAMILY_SAMPLES.map((font) => (
      <div key={font.id} style={{ display: "flex", alignItems: "baseline", gap: 34, marginBottom: 20 }}>
        <div style={{ width: 300, color: "#9ba9bf", fontSize: 20 }}>{font.family}</div>
        <div style={{ fontFamily: font.family, fontSize: 40, fontWeight: 600 }}>The quick brown fox · 0123456789</div>
      </div>
    ))}
    <div style={{ marginTop: 24, color: "#9ba9bf", fontSize: 18 }}>Each family is loaded from an installed Fontsource package, not a remote CSS URL.</div>
  </AbsoluteFill>
);
