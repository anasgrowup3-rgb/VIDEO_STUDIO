import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { getCaptionLayout } from "./text-layout";

export type TextEffectProps = { text: string; accent?: string; color?: string; fontFamily?: string };

export const KineticTitle: React.FC<TextEffectProps> = ({ text, accent = "#9cc4ff", color = "#ffffff", fontFamily = "Inter" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 14, stiffness: 110, mass: 0.7 } });
  const y = interpolate(progress, [0, 1], [80, 0]);
  const opacity = interpolate(progress, [0, 0.35, 1], [0, 0.7, 1]);
  return <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: "#10131a", fontFamily }}>
    <div style={{ overflow: "hidden", padding: 24 }}>
      <div style={{ color: accent, fontSize: 22, letterSpacing: 9, fontWeight: 700, textTransform: "uppercase", opacity }}>VIDEO STUDIO</div>
      <div style={{ color, fontSize: 104, fontWeight: 700, letterSpacing: -4, opacity, transform: `translateY(${y}px)`, maxWidth: 1500, textAlign: "center" }}>{text}</div>
    </div>
  </AbsoluteFill>;
};

export const WordReveal: React.FC<TextEffectProps> = ({ text, accent = "#f7c66b", color = "#ffffff", fontFamily = "Inter" }) => {
  const frame = useCurrentFrame();
  const words = text.split(/\\s+/).filter(Boolean);
  return <AbsoluteFill style={{ backgroundColor: "#111318", justifyContent: "center", alignItems: "center", padding: 90, fontFamily }}>
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.22em", maxWidth: 1500 }}>
      {words.map((word, index) => {
        const opacity = interpolate(frame, [index * 7, index * 7 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const y = interpolate(frame, [index * 7, index * 7 + 12], [34, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return <span key={index} style={{ color: index === words.length - 1 ? accent : color, opacity, transform: `translateY(${y}px)`, fontSize: 82, fontWeight: 700 }}>{word}</span>;
      })}
    </div>
  </AbsoluteFill>;
};

export const CaptionPop: React.FC<TextEffectProps> = ({ text, accent = "#f6e05e", color = "#ffffff", fontFamily = "Inter" }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const scale = spring({ frame, fps, config: { damping: 12, stiffness: 180 } });
  const layout = getCaptionLayout(text, width, height);
  return <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: layout.bottom, paddingLeft: "8%", paddingRight: "8%", backgroundColor: "transparent", fontFamily, boxSizing: "border-box" }}>
    <div style={{
      boxSizing: "border-box", width: "100%", maxWidth: layout.maxWidth, maxHeight: layout.maxHeight,
      backgroundColor: accent, color, padding: `${layout.paddingY}px ${layout.paddingX}px`,
      borderRadius: 14, fontSize: layout.fontSize, fontWeight: 800, lineHeight: layout.lineHeight,
      textAlign: "center", whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "normal",
      transform: `scale(${scale})`, transformOrigin: "center bottom", boxShadow: "0 12px 50px #0007"
    }}>{text}</div>
  </AbsoluteFill>;
};

export const TextEffects = { "kinetic-title": KineticTitle, "word-reveal": WordReveal, "caption-pop": CaptionPop } as const;
