import React from "react";
import {
  AbsoluteFill, Audio, Video, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { createTransitionPresentation, type TransitionId } from "../library/transitions";
import { getStyle } from "../styles/library";
import { CaptionPop } from "./effects/TextEffects";
import { LowerThird } from "./effects/SpatialEffects";
import { KineticWordStack, defaultKineticWordStackProps } from "../library/vendor/rendercomp/components/kinetic-word-stack/KineticWordStack";
import { LowerThirdGlassCard, defaultLowerThirdGlassCardProps } from "../library/vendor/rendercomp/components/lower-third-glass-card/LowerThirdGlassCard";
import { GlitchText, defaultGlitchTextProps } from "../library/vendor/rendercomp/components/glitch-text/GlitchText";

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
  fontFamily: string;
  transitionId: string;
  effectId: string;
  trimStartFrame: number;
  trimEndFrame: number;
  captions: CaptionCue[];
};

export const EditorVideo: React.FC<EditorVideoProps> = ({
  assetPath, title, subtitle, styleId, audioPath, fontFamily, transitionId, effectId, trimStartFrame, trimEndFrame, captions
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const style = getStyle(styleId) ?? getStyle("cinematic-documentary")!;
  const titleProgress = spring({ frame: frame - 12, fps, config: { damping: 18, stiffness: 95 } });
  const titleOpacity = interpolate(frame, [8, 28, 150, 175], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleY = interpolate(titleProgress, [0, 1], [54, 0]);
  const totalSourceFrames = Math.max(1, trimEndFrame - trimStartFrame);
  const transitionFrames = Math.min(24, 2 * Math.floor(totalSourceFrames / 8));
  const midpoint = Math.ceil(totalSourceFrames / 2);
  const firstDuration = midpoint + transitionFrames / 2;
  const secondStart = midpoint - transitionFrames / 2;
  const secondDuration = totalSourceFrames - secondStart;
  const normalizedTransition = transitionId.replace(/^remotion-/, "") as TransitionId;
  const transitionPresentation = createTransitionPresentation(normalizedTransition);
  const transitionTiming = linearTiming({ durationInFrames: Math.max(1, transitionFrames) });
  const usesStandaloneTypography = effectId === "rendercomp-effect-kinetic-word-stack" || effectId === "rendercomp-effect-glitch-text" || effectId === "rendercomp-effect-lower-third-glass-card";
  const showMainTitle = Boolean(title) && !usesStandaloneTypography;
  const videoStyle = {
    width: "100%",
    height: "100%",
    objectFit: "cover" as const,
    filter: `contrast(${style.color.contrast}) saturate(${style.color.saturation})`
  };
  const placeholder = (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", color: "#dce5f3", background: "radial-gradient(circle at 50% 35%, #293a58, #090d16 72%)" }}>
      <div style={{ fontSize: 26, letterSpacing: 8, color: "#8bb8ff" }}>VIDEO STUDIO</div>
      <div style={{ fontSize: 72, fontWeight: 800, marginTop: 24 }}>Your edit preview</div>
      <div style={{ fontSize: 24, color: "#a8b4c7", marginTop: 18 }}>Upload a source clip to begin</div>
    </AbsoluteFill>
  );
  const firstScene = assetPath
    ? <Video src={staticFile(assetPath)} startFrom={trimStartFrame} endAt={trimStartFrame + firstDuration} style={videoStyle} />
    : placeholder;
  const secondScene = assetPath
    ? <Video src={staticFile(assetPath)} startFrom={trimStartFrame + secondStart} endAt={trimEndFrame} style={videoStyle} />
    : placeholder;

  return (
    <AbsoluteFill style={{ backgroundColor: "#080b12", fontFamily, overflow: "hidden", perspective: 1200 }}>
      {transitionFrames > 0 ? (
        <TransitionSeries>
          <TransitionSeries.Sequence durationInFrames={firstDuration}>{firstScene}</TransitionSeries.Sequence>
          <TransitionSeries.Transition presentation={transitionPresentation} timing={transitionTiming} />
          <TransitionSeries.Sequence durationInFrames={secondDuration}>{secondScene}</TransitionSeries.Sequence>
        </TransitionSeries>
      ) : firstScene}
      {showMainTitle && <Sequence from={0} durationInFrames={Math.min(180, totalSourceFrames)}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 100, pointerEvents: "none" }}>
          <div style={{ opacity: titleOpacity, transform: `translateY(${titleY}px)`, textAlign: "center", color: "#fff", fontSize: 88, lineHeight: 1.05, fontWeight: 800, textShadow: "0 8px 38px #000c", maxWidth: "90%" }}>{title}</div>
          {subtitle && <div style={{ opacity: titleOpacity, marginTop: 28, color: "#d7e5fb", fontSize: 30, letterSpacing: 3, textShadow: "0 3px 20px #000" }}>{subtitle}</div>}
        </AbsoluteFill>
      </Sequence>}
      {title && effectId === "lower-third" && <Sequence from={Math.min(45, totalSourceFrames - 1)} durationInFrames={Math.min(Math.floor(fps * 5), totalSourceFrames)}><LowerThird name={title} role={subtitle || style.name} /></Sequence>}
      {title && effectId === "caption-pop" && <Sequence from={Math.min(45, totalSourceFrames - 1)} durationInFrames={Math.min(Math.floor(fps * 3), totalSourceFrames)}><CaptionPop text={title} /></Sequence>}
      {title && effectId === "rendercomp-effect-kinetic-word-stack" && <Sequence from={0} durationInFrames={Math.min(120, totalSourceFrames)}>
        <KineticWordStack {...defaultKineticWordStackProps} backgroundColor="transparent" words={title.split(/\s+/).filter(Boolean).slice(0, 6)} />
      </Sequence>}
      {title && effectId === "rendercomp-effect-lower-third-glass-card" && <Sequence from={Math.min(8, totalSourceFrames - 1)} durationInFrames={Math.min(120, totalSourceFrames)}>
        <LowerThirdGlassCard {...defaultLowerThirdGlassCardProps} backgroundColor="transparent" nameText={title} titleText={subtitle || style.name} />
      </Sequence>}
      {title && effectId === "rendercomp-effect-glitch-text" && <Sequence from={0} durationInFrames={Math.min(120, totalSourceFrames)}>
        <GlitchText {...defaultGlitchTextProps} text={title} backgroundColor="transparent" duration={Math.max(1, Math.min(4, totalSourceFrames / fps))} />
      </Sequence>}
      {captions.map((cue, index) => <Sequence key={index} from={Math.max(0, cue.startFrame)} durationInFrames={Math.max(1, cue.endFrame - cue.startFrame)}>
        <CaptionPop text={cue.text} />
      </Sequence>)}
      {audioPath && <Audio src={staticFile(audioPath)} volume={0.32} />}
    </AbsoluteFill>
  );
};
