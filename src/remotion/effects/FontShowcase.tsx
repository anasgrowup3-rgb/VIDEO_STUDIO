import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT_CATALOG } from "../../assets/fonts";

export const FontShowcase: React.FC = () => <AbsoluteFill style={{ background: "#0b1020", color: "#f7f9fc", padding: 54, fontFamily: "Inter" }}>
  <div style={{ fontSize: 16, letterSpacing: 6, color: "#8bb8ff", marginBottom: 24 }}>VIDEO STUDIO · LICENSED FONT LIBRARY</div>
  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px 42px" }}>
    {FONT_CATALOG.map((font) => <div key={font.id} style={{ borderBottom: "1px solid #ffffff24", paddingBottom: 12 }}>
      <div style={{ fontFamily: font.family, fontWeight: font.weight, fontSize: 34, lineHeight: 1.2 }}>The quick brown fox 0123456789</div>
      <div style={{ fontSize: 12, color: "#91a0b8", marginTop: 7 }}>{font.family} · {font.weight} · {font.license}</div>
    </div>)}
  </div>
</AbsoluteFill>;
