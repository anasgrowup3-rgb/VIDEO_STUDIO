import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const ParallaxCard: React.FC<{ title: string; description: string }> = ({ title, description }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 80 } });
  const rotateY = interpolate(frame, [0, 90], [-22, 8], { extrapolateRight: "clamp" });
  const rotateX = interpolate(frame, [0, 90], [12, -4], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, #344b72, #0c1018 70%)", justifyContent: "center", alignItems: "center", perspective: 1400, fontFamily: "Inter" }}>
    <div style={{ width: 980, padding: 80, borderRadius: 36, background: "linear-gradient(135deg, #ffffff24, #ffffff08)", border: "1px solid #ffffff45", boxShadow: "0 45px 120px #0009", backdropFilter: "blur(18px)", transform: `translateY(${interpolate(enter,[0,1],[100,0])}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${interpolate(enter,[0,1],[0.86,1])})`, transformStyle: "preserve-3d" }}>
      <div style={{ color: "#9ec5ff", letterSpacing: 8, fontWeight: 700, fontSize: 22 }}>SPATIAL MOTION</div>
      <div style={{ color: "#fff", fontSize: 88, fontWeight: 800, marginTop: 28 }}>{title}</div>
      <div style={{ color: "#c9d4e6", fontSize: 30, marginTop: 20 }}>{description}</div>
    </div>
  </AbsoluteFill>;
};

export const LowerThird: React.FC<{ name: string; role: string; accent?: string }> = ({ name, role, accent = "#8bb8ff" }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 18, 150, 170], [-900, 0, 0, -900], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const opacity = interpolate(frame, [0, 12, 150, 170], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ justifyContent: "flex-end", padding: 90, fontFamily: "Inter", pointerEvents: "none" }}>
    <div style={{ transform: `translateX(${x}px)`, opacity, display: "flex", alignItems: "stretch", gap: 22, maxWidth: 850 }}>
      <div style={{ width: 9, background: accent, borderRadius: 8 }} />
      <div style={{ background: "#10131add", padding: "22px 34px", borderRadius: 12 }}>
        <div style={{ color: "#fff", fontWeight: 800, fontSize: 42 }}>{name}</div>
        <div style={{ color: accent, fontSize: 24, marginTop: 6 }}>{role}</div>
      </div>
    </div>
  </AbsoluteFill>;
};
