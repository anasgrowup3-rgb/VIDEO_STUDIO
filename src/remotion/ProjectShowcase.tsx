import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type ProjectShowcaseProps = {
  projectName: string;
  tagline: string;
  description: string;
  features: string[];
  sourceUrl: string;
  screenshotPaths: string[];
  audioPath: string;
  accentColor: string;
  durationSeconds: number;
  outputWidth: number;
  outputHeight: number;
  fps: number;
};

const Intro: React.FC<{ name: string; tagline: string; accent: string }> = ({ name, tagline, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 18, stiffness: 90 } });
  const opacity = interpolate(frame, [0, 12, 90, 110], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ justifyContent: "center", padding: "10%", opacity, background: "radial-gradient(circle at 72% 24%, #24395d 0%, #111a2b 40%, #080d17 100%)" }}>
    <div style={{ color: accent, fontSize: 22, fontWeight: 800, letterSpacing: 8, textTransform: "uppercase" }}>A PROJECT SHOWCASE</div>
    <div style={{ color: "#f5f8ff", fontSize: 92, fontWeight: 900, lineHeight: 0.98, marginTop: 36, transform: `translateY(${(1 - progress) * 60}px)`, maxWidth: "90%" }}>{name}</div>
    <div style={{ color: "#c5d4eb", fontSize: 34, lineHeight: 1.3, marginTop: 32, maxWidth: "80%" }}>{tagline}</div>
    <div style={{ width: 160, height: 7, borderRadius: 9, background: accent, marginTop: 46, transform: `scaleX(${progress})`, transformOrigin: "left" }} />
  </AbsoluteFill>;
};

const FeatureScene: React.FC<{ name: string; description: string; features: string[]; screenshotPaths: string[]; accent: string }> = ({ name, description, features, screenshotPaths, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({ frame, fps, config: { damping: 20, stiffness: 100 } });
  return <AbsoluteFill style={{ background: "linear-gradient(135deg,#0a101c,#15243a 65%,#0c1320)", padding: "7%", flexDirection: "row", gap: 48, alignItems: "center" }}>
    <div style={{ flex: 1, color: "#f4f7fc" }}>
      <div style={{ color: accent, fontSize: 20, fontWeight: 800, letterSpacing: 5 }}>WHAT IT DOES</div>
      <div style={{ fontSize: 54, fontWeight: 850, marginTop: 24, lineHeight: 1.05 }}>{name}</div>
      <div style={{ color: "#aebed5", fontSize: 24, lineHeight: 1.35, marginTop: 20 }}>{description}</div>
      <div style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 16 }}>
        {features.slice(0, 4).map((feature, index) => <div key={feature} style={{ display: "flex", alignItems: "center", gap: 14, opacity: interpolate(frame, [index * 9, index * 9 + 12], [0, 1], { extrapolateRight: "clamp" }), transform: `translateX(${(1 - reveal) * 20}px)` }}>
          <span style={{ width: 12, height: 12, borderRadius: 99, background: accent, flexShrink: 0 }} />
          <span style={{ color: "#e3ebf8", fontSize: 22 }}>{feature}</span>
        </div>)}
      </div>
    </div>
    <div style={{ flex: 1, minWidth: 0, height: "78%", border: "1px solid #ffffff25", borderRadius: 26, overflow: "hidden", background: "linear-gradient(135deg,#20324c,#0a101a)", boxShadow: "0 30px 90px #0008", transform: `perspective(1000px) rotateY(${(1 - reveal) * -9}deg)` }}>
      {screenshotPaths[0] ? <Img src={staticFile(screenshotPaths[0])} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: accent, fontSize: 42, fontWeight: 900, letterSpacing: 5 }}>{name.toUpperCase()}</div>}
    </div>
  </AbsoluteFill>;
};

const ProofScene: React.FC<{ features: string[]; sourceUrl: string; accent: string }> = ({ features, sourceUrl, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 18, stiffness: 85 } });
  return <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%,#20395b,#0b1220 75%)", justifyContent: "center", alignItems: "center", padding: "8%" }}>
    <div style={{ color: accent, fontSize: 20, fontWeight: 800, letterSpacing: 6 }}>BUILT WITH PURPOSE</div>
    <div style={{ display: "flex", gap: 22, marginTop: 50, width: "100%" }}>
      {features.slice(0, 3).map((feature, index) => <div key={feature} style={{ flex: 1, minHeight: 250, padding: 28, borderRadius: 22, background: "#ffffff0d", border: "1px solid #ffffff22", transform: `translateY(${(1 - progress) * (index + 1) * 24}px)` }}>
        <div style={{ color: accent, fontSize: 40, fontWeight: 900 }}>0{index + 1}</div>
        <div style={{ color: "#f4f7fc", fontSize: 25, fontWeight: 750, marginTop: 24, lineHeight: 1.2 }}>{feature}</div>
      </div>)}
    </div>
    <div style={{ color: "#91a5c1", fontSize: 18, marginTop: 38 }}>{sourceUrl}</div>
  </AbsoluteFill>;
};

const Outro: React.FC<{ name: string; url: string; accent: string }> = ({ name, url, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 18, stiffness: 90 } });
  return <AbsoluteFill style={{ background: "linear-gradient(145deg,#101a2a,#070b13)", justifyContent: "center", alignItems: "center", padding: "8%" }}>
    <div style={{ color: accent, fontSize: 20, letterSpacing: 7, fontWeight: 800 }}>YOUR NEXT DISCOVERY</div>
    <div style={{ color: "#f7f9fd", fontSize: 86, fontWeight: 900, textAlign: "center", marginTop: 28, opacity: progress }}>{name}</div>
    <div style={{ color: "#c0cee2", fontSize: 28, marginTop: 26, opacity: progress }}>{url}</div>
    <div style={{ background: accent, color: "#07101c", fontSize: 22, fontWeight: 900, padding: "18px 36px", borderRadius: 50, marginTop: 48, transform: `scale(${0.9 + progress * 0.1})` }}>EXPLORE THE PROJECT</div>
    <div style={{ color: "#62748d", fontSize: 14, position: "absolute", bottom: 48 }}>Created with VIDEO_STUDIO</div>
  </AbsoluteFill>;
};

export const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({
  projectName, tagline, description, features, sourceUrl, screenshotPaths, audioPath, accentColor, durationSeconds, fps
}) => {
  const introFrames = Math.round(durationSeconds * fps * 0.2);
  const featureFrames = Math.round(durationSeconds * fps * 0.28);
  const proofFrames = Math.round(durationSeconds * fps * 0.32);
  const outroFrames = Math.max(1, Math.round(durationSeconds * fps) - introFrames - featureFrames - proofFrames);
  return <AbsoluteFill style={{ backgroundColor: "#080d17" }}>
    <Sequence from={0} durationInFrames={introFrames}><Intro name={projectName} tagline={tagline} accent={accentColor} /></Sequence>
    <Sequence from={introFrames} durationInFrames={featureFrames}><FeatureScene name={projectName} description={description} features={features} screenshotPaths={screenshotPaths} accent={accentColor} /></Sequence>
    <Sequence from={introFrames + featureFrames} durationInFrames={proofFrames}><ProofScene features={features} sourceUrl={sourceUrl} accent={accentColor} /></Sequence>
    <Sequence from={introFrames + featureFrames + proofFrames} durationInFrames={outroFrames}><Outro name={projectName} url={sourceUrl} accent={accentColor} /></Sequence>
    {audioPath && <Audio src={staticFile(audioPath)} volume={0.22} />}
  </AbsoluteFill>;
};
