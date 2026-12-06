import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type QuoteShortsProps = {
  quote: string;
  author: string;
  source: string;
  cta: string;
  theme: "midnight" | "neon" | "sunset" | "paper" | "terminal";
};

const palettes = {
  midnight: { bg: ["#0b1026", "#131a3a", "#1b2350"], text: "#f4f6ff", accent: "#5eead4", muted: "#a5b4c8" },
  neon: { bg: ["#070707", "#101010", "#181818"], text: "#fafafa", accent: "#d4ff3f", muted: "#a3a3a3" },
  sunset: { bg: ["#1a0b2e", "#3b1154", "#76235c"], text: "#fff7ed", accent: "#fb923c", muted: "#f0b6a8" },
  paper: { bg: ["#efe9dd", "#e7dfd0", "#ded4c0"], text: "#1c1917", accent: "#b45309", muted: "#78716c" },
  terminal: { bg: ["#020c06", "#04140a", "#07210f"], text: "#d1fae5", accent: "#34d399", muted: "#86a995" }
};

export const QuoteShorts: React.FC<QuoteShortsProps> = ({ quote, author, source, cta, theme }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const palette = palettes[theme];
  const words = quote.trim().split(/\s+/).filter(Boolean);
  const revealStart = 18;
  const stagger = 7;
  const authorAt = revealStart + words.length * stagger + 20;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.055]);
  const grainShift = Math.sin(frame / 13) * 2;

  return <AbsoluteFill style={{ background: `linear-gradient(155deg, ${palette.bg.join(",")})`, color: palette.text, fontFamily: "Inter", justifyContent: "center", alignItems: "center", padding: 110, overflow: "hidden" }}>
    <div style={{ position: "absolute", width: 1150, height: 1150, borderRadius: "50%", background: palette.accent, filter: "blur(180px)", opacity: 0.09, transform: `translate(${grainShift}px, -120px)` }} />
    <div style={{ position: "absolute", top: 180, color: palette.accent, fontFamily: "Roboto Mono", letterSpacing: 8, fontSize: 24, fontWeight: 700 }}>A MOMENT TO REMEMBER</div>
    <div style={{ transform: `scale(${push})`, textAlign: "center", maxWidth: 1500, zIndex: 1 }}>
      <div style={{ fontSize: 170, lineHeight: 0.5, color: palette.accent, opacity: interpolate(frame,[0,16],[0,0.9],{extrapolateRight:"clamp"}) }}>“</div>
      <div style={{ fontSize: 68, lineHeight: 1.42, fontWeight: 600, letterSpacing: -1 }}>
        {words.map((word, i) => {
          const at = revealStart + i * stagger;
          const opacity = interpolate(frame, [at, at + 11], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16,1,0.3,1) });
          const y = interpolate(frame, [at, at + 11], [24, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return <span key={i} style={{ display: "inline-block", opacity, transform: `translateY(${y}px)`, marginRight: "0.25em" }}>{word}</span>;
        })}
      </div>
      <div style={{ marginTop: 64, opacity: interpolate(frame,[authorAt,authorAt+16],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"}), transform: `translateY(${interpolate(frame,[authorAt,authorAt+16],[20,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})}px)` }}>
        <div style={{ width: 90, height: 3, background: palette.accent, margin: "0 auto 22px" }} />
        <div style={{ fontSize: 38, fontWeight: 800, letterSpacing: 4, textTransform: "uppercase" }}>{author}</div>
        <div style={{ marginTop: 12, color: palette.muted, fontSize: 26 }}>{source}</div>
      </div>
    </div>
    <div style={{ position: "absolute", bottom: 100, fontFamily: "Roboto Mono", color: palette.muted, fontSize: 24, letterSpacing: 4, opacity: interpolate(frame,[durationInFrames-48,durationInFrames-30],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"}) }}>{cta}</div>
  </AbsoluteFill>;
};
