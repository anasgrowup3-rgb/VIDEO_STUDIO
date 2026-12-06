import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type MainVideoProps = {
  title: string;
  subtitle: string;
  background: string;
  accent: string;
};

export const MainVideo: React.FC<MainVideoProps> = ({ title, subtitle, background, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = interpolate(frame, [0, 18, 270, 300], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rise = interpolate(frame, [0, 24], [36, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const seconds = (frame / fps).toFixed(1);

  return (
    <AbsoluteFill style={{ background, color: "#f7f8fb", justifyContent: "center", padding: 120, fontFamily: "Arial, sans-serif" }}>
      <div style={{ opacity, transform: `translateY(${rise}px)` }}>
        <div style={{ color: accent, fontSize: 22, fontWeight: 700, letterSpacing: 8, textTransform: "uppercase" }}>{subtitle}</div>
        <h1 style={{ fontSize: 92, lineHeight: 1.05, maxWidth: 1400, margin: "32px 0", fontWeight: 750 }}>{title}</h1>
        <div style={{ width: 120, height: 6, background: accent, borderRadius: 4 }} />
      </div>
      <div style={{ position: "absolute", bottom: 54, left: 120, color: "#aab2c2", fontSize: 18, letterSpacing: 2 }}>PREVIEW COMPOSITION · {seconds}s</div>
    </AbsoluteFill>
  );
};