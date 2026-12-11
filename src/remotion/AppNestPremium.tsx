import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const C = { bg: "#030506", white: "#F7FAFC", cyan: "#45E7E1", lime: "#C8FF55", muted: "#829197" };
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp });
const Word: React.FC<{ text: string; color?: string; size?: number; delay?: number; mode?: "rise" | "scale" | "track" | "wipe"; style?: React.CSSProperties }> = ({ text, color = C.white, size = 104, delay = 0, mode = "rise", style }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = Math.max(0, f - delay);
  const p = spring({ frame: t, fps, config: { damping: 19, stiffness: 105, mass: 0.72 } });
  const opacity = ease(f, delay, delay + 5);
  const transform = mode === "scale" ? `scale(${interpolate(p, [0, 1], [0.72, 1])})` : mode === "track" ? `translateY(${interpolate(p, [0, 1], [18, 0])}px)` : `translateY(${interpolate(p, [0, 1], [90, 0])}px)`;
  const revealMask = mode === "wipe" ? `inset(0 ${interpolate(p, [0, 1], [100, 0])}% 0 0)` : undefined;
  const motionBlur = interpolate(p, [0, 0.72, 1], [7, 1.5, 0]);
  const letterSpacing = mode === "track" ? interpolate(p, [0, 1], [18, -3]) : -3;
  return <div style={{ color, fontSize: size, fontWeight: 850, letterSpacing, lineHeight: 0.98, opacity, transform, whiteSpace: "pre-line", textAlign: "center", textShadow: color === C.white ? "0 8px 50px #b9ffff16" : `0 0 42px ${color}55`, clipPath: revealMask, filter: `blur(${motionBlur}px)`, willChange: "transform, filter, clip-path", ...style }}>{text}</div>;
};
const Backdrop: React.FC<{ index: string; accent?: string }> = ({ index, accent = C.cyan }) => {
  const f = useCurrentFrame(); const drift = Math.sin(f / 46) * 18;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, #101b1d 0%, #070b0c 42%, #020304 100%)", overflow: "hidden" }}>
    <div style={{ position: "absolute", width: 900, height: 900, borderRadius: "50%", left: "50%", top: "48%", transform: `translate(-50%,-50%) translateY(${drift}px)`, border: `1px solid ${accent}20`, boxShadow: `0 0 120px ${accent}0c, inset 0 0 100px ${accent}08` }} />
    <div style={{ position: "absolute", width: 650, height: 650, borderRadius: "50%", left: "50%", top: "48%", transform: "translate(-50%,-50%)", border: "1px solid #ffffff0b" }} />
    <div style={{ position: "absolute", left: 70, top: 104, color: "#6c7a7e", fontFamily: "monospace", fontSize: 18, letterSpacing: 5 }}>APPNEST / 2026</div>
    <div style={{ position: "absolute", right: 70, top: 104, color: "#526064", fontFamily: "monospace", fontSize: 16, letterSpacing: 3 }}>{index}</div>
    {Array.from({ length: 18 }, (_, i) => <div key={i} style={{ position: "absolute", left: `${(i * 47 + 9) % 100}%`, top: `${(i * 71 + 13) % 100}%`, width: i % 4 === 0 ? 4 : 2, height: i % 4 === 0 ? 4 : 2, borderRadius: "50%", background: accent, opacity: 0.16 + (Math.sin(f / 17 + i) + 1) * 0.08 }} />)}
    <div style={{ position: "absolute", bottom: 90, left: 70, right: 70, height: 1, background: "linear-gradient(90deg,transparent,#ffffff24,transparent)" }} />
  </AbsoluteFill>;
};
const Scene: React.FC<{ children: React.ReactNode; index: string; accent?: string }> = ({ children, index, accent }) => <AbsoluteFill><Backdrop index={index} accent={accent}/>{children}</AbsoluteFill>;
const Center: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 720 }) => <div style={{ position: "absolute", left: 70, right: 70, top, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>{children}</div>;

const Brand: React.FC<{ final?: boolean }> = ({ final = false }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame: f, fps, config: { damping: 16, stiffness: 90, mass: 0.7 } });
  const spread = interpolate(p, [0, 1], [42, 0]);
  return <div style={{ position: "relative", fontSize: final ? 122 : 132, fontWeight: 950, letterSpacing: spread - 5, color: C.white, transform: `scale(${interpolate(p, [0, 1], [0.82, 1])})`, textShadow: "0 0 60px #45e7e144" }}>APPNEST<span style={{ color: C.cyan }}>.</span></div>;
};

export const AppNestPremium: React.FC = () => {
  const f = useCurrentFrame();
  const musicVolume = interpolate(f, [0, 24, 840, 899], [0, 0.24, 0.24, 0], clamp);
  return <AbsoluteFill style={{ background: C.bg, fontFamily: "Inter, Arial, sans-serif", overflow: "hidden" }}>
    <Audio src={staticFile("assets/music/cc0/menu-loop.ogg")} volume={musicVolume} loop />
    <Sequence from={0}><Audio src={staticFile("assets/audio/cc0/impact/fs-177242-cinematic-impact.ogg")} volume={0.24} /></Sequence>
    <Sequence from={90}><Audio src={staticFile("assets/audio/cc0/transition/fs-702773-swipe-wav.ogg")} volume={0.16} /></Sequence>
    <Sequence from={240}><Audio src={staticFile("assets/audio/cc0/impact/fs-177242-cinematic-impact.ogg")} volume={0.14} /></Sequence>
    <Sequence from={330}><Audio src={staticFile("assets/audio/cc0/whoosh/fs-683101-quick-woosh.ogg")} volume={0.15} /></Sequence>
    <Sequence from={720}><Audio src={staticFile("assets/audio/cc0/impact/fs-177242-cinematic-impact.ogg")} volume={0.18} /></Sequence>
    <Sequence from={330}><Audio src={staticFile("assets/audio/cc0/ding/fs-634690-lil-pip.ogg")} volume={0.12} /></Sequence>
    <Sequence from={354}><Audio src={staticFile("assets/audio/cc0/ding/fs-634690-lil-pip.ogg")} volume={0.12} /></Sequence>
    <Sequence from={378}><Audio src={staticFile("assets/audio/cc0/ding/fs-634690-lil-pip.ogg")} volume={0.13} /></Sequence>
    <Sequence from={450}><Audio src={staticFile("assets/audio/cc0/transition/fs-786514-swoosh-v2.ogg")} volume={0.12} /></Sequence>
    <Sequence from={570}><Audio src={staticFile("assets/audio/cc0/transition/fs-816262-broomstick-whoosh-3-quiet-okm1.ogg")} volume={0.1} /></Sequence>
    <Sequence from={0} durationInFrames={90}><Scene index="01 — BRAND"><Center top={790}><Brand/><div style={{ width: 160, height: 3, background: C.cyan, transform: `scaleX(${ease(f, 28, 55)})`, boxShadow: "0 0 24px #45e7e1" }}/></Center></Scene></Sequence>
    <Sequence from={90} durationInFrames={150}><Scene index="02 — BEGIN"><Center top={660}><Word text="НОВОЕ" size={128} mode="track" delay={0}/><Word text="НАЧИНАЕТСЯ" size={88} color={C.cyan} delay={22} mode="wipe"/></Center><div style={{ position:"absolute", left:100, right:100, top:1190, height:2, background:"linear-gradient(90deg,transparent,#45e7e188,transparent)", transform:`scaleX(${ease(f, 120, 165)})` }}/></Scene></Sequence>
    <Sequence from={240} durationInFrames={90}><Scene index="03 — DISCOVER"><Center top={680}><Word text="С ОДНОГО" size={86} delay={0}/><Word text="ОТКРЫТИЯ." size={116} color={C.cyan} delay={14} mode="scale"/></Center><div style={{ position:"absolute", top:560, left:"50%", width:360, height:360, border:"1px solid #45e7e144", borderRadius:"50%", transform:`translate(-50%,-50%) scale(${interpolate(f,[240,300],[0.55,1.3],clamp)})`, opacity:0.65 }}/></Scene></Sequence>
    <Sequence from={330} durationInFrames={120}><Scene index="04 — ACTION" accent={C.lime}><Center top={610}><Word text="ИЩИ." size={132} delay={0}/><Word text="ВЫБИРАЙ." size={112} color={C.lime} delay={24} mode="scale"/><Word text="ОТКРЫВАЙ." size={112} delay={48} mode="track"/></Center></Scene></Sequence>
    <Sequence from={450} durationInFrames={120}><Scene index="05 — YOUR NEXT"><Center top={600}><Word text="ТВОЙ СЛЕДУЮЩИЙ" size={64} delay={0}/><Word text="ФАВОРИТ" size={132} color={C.cyan} delay={15} mode="scale"/><Word text="БЛИЖЕ, ЧЕМ КАЖЕТСЯ." size={54} delay={36} mode="wipe"/></Center></Scene></Sequence>
    <Sequence from={570} durationInFrames={150}><Scene index="06 — MORE"><Center top={650}><Word text="МЕНЬШЕ" size={96} delay={0}/><Word text="СЛУЧАЙНОСТЕЙ." size={72} color="#AAB6B9" delay={15} mode="wipe"/><div style={{ width: 230, height: 2, background: C.lime, margin: "18px 0", boxShadow:"0 0 25px #c8ff55" }}/><Word text="БОЛЬШЕ" size={96} delay={40}/><Word text="ОТКРЫТИЙ." size={112} color={C.lime} delay={56} mode="scale"/></Center></Scene></Sequence>
    <Sequence from={720} durationInFrames={180}><Scene index="07 — APPNEST" accent={C.lime}><Center top={690}><Brand final/><Word text="ОТКРЫВАЙ" size={74} delay={48} mode="track"/><Word text="НОВОЕ." size={116} color={C.lime} delay={66} mode="scale"/></Center></Scene></Sequence>
  </AbsoluteFill>;
};
