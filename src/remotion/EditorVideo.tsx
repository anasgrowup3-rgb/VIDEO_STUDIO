import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { getStyle } from "../styles/library";
import { CaptionPop } from "./effects/TextEffects";
import { LowerThird } from "./effects/SpatialEffects";

export type CaptionCue = { text: string; startFrame: number; endFrame: number };
export type EditorVideoProps = {
  assetPath: string;
  durationSeconds: number;
  outputWidth: number;
  outputHeight: number;
  fps: number;
  title: string;
  subtitle: string;
  styleId: string;
  audioPath: string;
  trimStartFrame: number;
  trimEndFrame: number;
  captions: CaptionCue[];
};

export const EditorVideo: React.FC<EditorVideoProps> = ({
  assetPath, title, subtitle, styleId, audioPath, trimStartFrame, trimEndFrame, captions
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const style = getStyle(styleId) ?? getStyle("cinematic-documentary")!;
  const titleProgress = spring({ frame: frame - 12, fps, config: { damping: 18, stiffness: 95 } });
  const titleOpacity = interpolate(frame, [8, 28, 150, 175], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleY = interpolate(titleProgress, [0, 1], [54, 0]);

  return <AbsoluteFill style={{ backgroundColor: "#080b12", fontFamily: "Inter", overflow: "hidden" }}>
    {assetPath
      ? <OffthreadVideo src={staticFile(assetPath)} startFrom={trimStartFrame} endAt={trimEndFrame} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `contrast(${style.color.contrast}) saturate(${style.color.saturation})` }} />
      : <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", color: "#dce5f3", background: "radial-gradient(circle at 50% 35%, #293a58, #090d16 72%)" }}>
          <div style={{ fontSize: 26, letterSpacing: 8, color: "#8bb8ff" }}>VIDEO STUDIO</div>
          <div style={{ fontSize: 72, fontWeight: 800, marginTop: 24 }}>Your edit preview</div>
          <div style={{ fontSize: 24, color: "#a8b4c7", marginTop: 18 }}>Upload a source clip to begin</div>
        </AbsoluteFill>}
    {title && <Sequence from={0} durationInFrames={180}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 100, pointerEvents: "none" }}>
        <div style={{ opacity: titleOpacity, transform: `translateY(${titleY}px)`, textAlign: "center", color: "#fff", fontSize: 88, lineHeight: 1.05, fontWeight: 800, textShadow: "0 8px 38px #000c", maxWidth: "90%" }}>{title}</div>
        {subtitle && <div style={{ opacity: titleOpacity, marginTop: 28, color: "#d7e5fb", fontSize: 30, letterSpacing: 3, textShadow: "0 3px 20px #000" }}>{subtitle}</div>}
      </AbsoluteFill>
    </Sequence>}
    {title && <Sequence from={Math.max(0, Math.floor(fps * 1.5))} durationInFrames={Math.floor(fps * 5)}>
      <LowerThird name={title} role={subtitle || style.name} />
    </Sequence>}
    {captions.map((cue, index) => <Sequence key={index} from={Math.max(0, cue.startFrame)} durationInFrames={Math.max(1, cue.endFrame - cue.startFrame)}>
      <CaptionPop text={cue.text} />
    </Sequence>)}
    {audioPath && <Audio src={staticFile(audioPath)} volume={0.32} />}
  </AbsoluteFill>;
};
