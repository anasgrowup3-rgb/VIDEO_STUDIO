import React from "react";
import { AbsoluteFill, Audio, Video, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { getStyle } from "../styles/library";
import type { Timeline, TimelineClip } from "../timeline/model";
import { CaptionPop } from "./effects/TextEffects";
import { OndaBlurReveal } from "./effects/OndaBlurReveal";
import { OndaCameraShake } from "./effects/OndaCameraShake";
import { LowerThird } from "./effects/SpatialEffects";
import { GlitchText, defaultGlitchTextProps } from "../library/vendor/rendercomp/components/glitch-text/GlitchText";
import { KineticWordStack, defaultKineticWordStackProps } from "../library/vendor/rendercomp/components/kinetic-word-stack/KineticWordStack";
import { LowerThirdGlassCard, defaultLowerThirdGlassCardProps } from "../library/vendor/rendercomp/components/lower-third-glass-card/LowerThirdGlassCard";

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
  timeline?: Timeline;
  motionAssetPath?: string;
  motionAssetMode?: "overlay" | "replace";
  motionAssetOpacity?: number;
  motionAssetLoop?: boolean;
  templateAssetPath?: string;
  templateDurationFrames?: number;
};

const TimelineAudioClip: React.FC<{ clip: TimelineClip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const fadeInFrames = clip.fadeInFrames ?? 0;
  const fadeOutFrames = clip.fadeOutFrames ?? 0;
  const fadeIn = fadeInFrames > 0 ? interpolate(frame, [0, fadeInFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const fadeOut = fadeOutFrames > 0 ? interpolate(frame, [Math.max(0, clip.durationFrames - fadeOutFrames), clip.durationFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  return <Audio src={staticFile("uploads/" + clip.assetId)} startFrom={clip.sourceStartFrame} playbackRate={clip.playbackRate} volume={clip.volume * Math.min(fadeIn, fadeOut)} loop={clip.loop ?? false} />;
};

const TimelineVideoClip: React.FC<{ clip: TimelineClip; transitionId: string; footageFilter: string }> = ({ clip, transitionId, footageFilter }) => {
  const frame = useCurrentFrame();
  const transitionFrames = Math.min(18, Math.max(4, Math.floor(clip.durationFrames / 4)));
  const enter = interpolate(frame, [0, transitionFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const leave = interpolate(frame, [clip.durationFrames - transitionFrames, clip.durationFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const progress = Math.min(enter, leave);
  const from = 1 - enter;
  const transitionStyle: React.CSSProperties = (() => {
    switch (transitionId) {
      case "remotion-fade": return { opacity: clip.opacity * progress };
      case "remotion-slide": return { opacity: clip.opacity * progress, transform: "translateX(" + from * 90 + "px)" };
      case "remotion-wipe": return { opacity: clip.opacity, clipPath: "inset(0 " + from * 100 + "% 0 0)" };
      case "remotion-flip": return { opacity: clip.opacity * progress, transform: "perspective(900px) rotateY(" + from * 85 + "deg)" };
      case "remotion-clock-wipe": return { opacity: clip.opacity, maskImage: "conic-gradient(#000 0deg " + enter * 360 + "deg, transparent " + enter * 360 + "deg)", WebkitMaskImage: "conic-gradient(#000 0deg " + enter * 360 + "deg, transparent " + enter * 360 + "deg)" };
      case "remotion-iris": return { opacity: clip.opacity, clipPath: "circle(" + enter * 78 + "% at 50% 50%)" };
      case "remotion-cube": return { opacity: clip.opacity * progress, transform: "translateX(" + from * 90 + "px) rotateY(" + from * 70 + "deg)" };
      case "remotion-dissolve": return { opacity: clip.opacity * progress, filter: footageFilter + " blur(" + from * 14 + "px)" };
      case "remotion-zoom-in-out": return { opacity: clip.opacity * progress, transform: "scale(" + (1.12 - enter * 0.12) + ")" };
      case "remotion-cross-zoom": return { opacity: clip.opacity * progress, transform: "scale(" + (1.5 - enter * 0.5) + ")" };
      case "remotion-linear-blur": return { opacity: clip.opacity * progress, filter: footageFilter + " blur(" + from * 18 + "px)" };
      case "remotion-blur-slide": return { opacity: clip.opacity * progress, filter: footageFilter + " blur(" + from * 16 + "px)", transform: "translateX(" + from * 120 + "px)" };
      case "remotion-film-burn": return { opacity: clip.opacity * progress, filter: footageFilter + " brightness(" + (0.72 + enter * 0.28) + ") saturate(" + (1.35 - from * 0.35) + ")" };
      case "remotion-ripple": return { opacity: clip.opacity * progress, filter: footageFilter + " blur(" + from * 5 + "px)", transform: "skewX(" + Math.sin(frame / 2) * from * 8 + "deg)" };
      case "remotion-swap": return { opacity: clip.opacity * progress, transform: "perspective(900px) rotateY(" + from * 90 + "deg)" };
      case "remotion-push-cut": return { opacity: clip.opacity * progress, transform: "translateX(" + from * 260 + "px)" };
      case "remotion-dreamy-zoom": return { opacity: clip.opacity * progress, filter: footageFilter + " blur(" + from * 12 + "px)", transform: "scale(" + (1.25 - enter * 0.25) + ") rotate(" + from * -3 + "deg)" };
      case "remotion-book-flip": return { opacity: clip.opacity * progress, transformOrigin: "left center", transform: "rotateY(" + from * -88 + "deg)" };
      case "remotion-crosswarp": return { opacity: clip.opacity * progress, transform: "skewX(" + from * 24 + "deg) scale(" + (1 + from * 0.12) + ")" };
      case "remotion-zoom-blur": return { opacity: clip.opacity * progress, filter: footageFilter + " blur(" + from * 15 + "px)", transform: "scale(" + (1.5 - enter * 0.5) + ")" };
      default: return { opacity: clip.opacity * progress };
    }
  })();
  return <Video src={staticFile("uploads/" + clip.assetId)} startFrom={clip.sourceStartFrame} endAt={clip.sourceStartFrame + Math.ceil(clip.durationFrames * clip.playbackRate)} playbackRate={clip.playbackRate} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: clip.opacity, filter: footageFilter, ...transitionStyle }} />;
};
export const EditorVideo: React.FC<EditorVideoProps> = ({
  assetPath, title, subtitle, styleId, audioPath, fontFamily, transitionId, effectId, trimStartFrame, trimEndFrame, captions,
  motionAssetPath = "", motionAssetMode = "overlay", motionAssetOpacity = 0.85, motionAssetLoop = false,
  templateAssetPath = "", templateDurationFrames = 0, timeline
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const style = getStyle(styleId) ?? getStyle("cinematic-documentary")!;
  const titleProgress = spring({ frame: frame - 12, fps, config: { damping: 18, stiffness: 95 } });
  const titleOpacity = interpolate(frame, [8, 28, 150, 175], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleY = interpolate(titleProgress, [0, 1], [54, 0]);
  const progress = Math.max(0, Math.min(1, titleProgress));
  const temperatureFilter = style.color.temperature >= 0 ? `sepia(${style.color.temperature * 0.018})` : `hue-rotate(${style.color.temperature * 2}deg)`;
  const footageFilter = `contrast(${style.color.contrast}) saturate(${style.color.saturation}) ${temperatureFilter}`;
  const styleAccent = style.visual?.accentColor ?? "#8bb8ff";
  const styleOverlay = (() => {
    switch (style.visual?.overlay) {
      case "letterbox": return <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "10%", background: "#000" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "10%", background: "#000" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(0,0,0,0.35) 100%)" }} />
      </AbsoluteFill>;
      case "scanlines": return <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.38, mixBlendMode: "multiply", background: "repeating-linear-gradient(180deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 1px, transparent 1px, transparent 4px)" }} />;
      case "acid-hud": return <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", inset: 28, border: `1px solid ${styleAccent}99` }} />
        <div style={{ position: "absolute", top: 46, left: 54, color: styleAccent, fontFamily: "monospace", fontSize: 18, letterSpacing: 3 }}>VIDEO STUDIO / FRAMEJAM</div>
        <div style={{ position: "absolute", top: 46, right: 54, color: styleAccent, fontFamily: "monospace", fontSize: 18 }}>01 — 06</div>
        <div style={{ position: "absolute", left: 54, right: 54, bottom: 48, height: 3, background: "rgba(255,255,255,0.18)" }}><div style={{ width: `${Math.round(progress * 100)}%`, height: "100%", background: styleAccent }} /></div>
      </AbsoluteFill>;
      case "ink-paper": return <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.22, mixBlendMode: "multiply", background: "linear-gradient(135deg, rgba(239,232,214,0.72), rgba(217,207,182,0.22)), repeating-linear-gradient(0deg, rgba(50,40,30,0.08) 0px, rgba(50,40,30,0.08) 1px, transparent 1px, transparent 5px)" }} />;
      case "case-file": return <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 48%, rgba(12,13,10,0.42) 100%)", border: `2px solid ${styleAccent}99` }}><div style={{ position: "absolute", left: 44, top: 0, bottom: 0, width: 3, background: styleAccent, opacity: 0.72 }} /></AbsoluteFill>;
      case "parchment": return <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.2, mixBlendMode: "multiply", background: "radial-gradient(ellipse at center, rgba(238,227,200,0.12), rgba(201,178,138,0.7))" }} />;
      default: return null;
    }
  })();
  const timelineVideoClips = timeline?.tracks.filter((track) => track.kind === "video" && !track.muted).flatMap((track) => track.clips).sort((a, b) => a.startFrame - b.startFrame) ?? [];
  const timelineAudioClips = timeline?.tracks.filter((track) => track.kind === "audio" && !track.muted).flatMap((track) => track.clips).sort((a, b) => a.startFrame - b.startFrame) ?? [];
  const transitionStyle: React.CSSProperties = (() => {
    const y = titleY;
    const from = 1 - progress;
    switch (transitionId) {
      case "remotion-fade": return { opacity: progress, transform: `translateY(${y}px)` };
      case "remotion-slide": return { transform: `translate(${from * 180}px, ${y}px)` };
      case "remotion-wipe": return { clipPath: `inset(0 ${from * 100}% 0 0)`, transform: `translateY(${y}px)` };
      case "remotion-flip": return { transform: `rotateY(${from * 85}deg) translateY(${y}px)` };
      case "remotion-clock-wipe": return { maskImage: `conic-gradient(#000 0deg ${progress * 360}deg, transparent ${progress * 360}deg)`, WebkitMaskImage: `conic-gradient(#000 0deg ${progress * 360}deg, transparent ${progress * 360}deg)`, transform: `translateY(${y}px)` };
      case "remotion-iris": return { clipPath: `circle(${progress * 78}% at 50% 50%)`, transform: `translateY(${y}px)` };
      case "remotion-cube": return { transform: `translateX(${from * 90}px) rotateY(${from * 70}deg) translateY(${y}px)` };
      case "remotion-dissolve": return { opacity: progress, filter: `blur(${from * 14}px)`, transform: `translateY(${y}px)` };
      case "remotion-zoom-in-out": return { transform: `scale(${1.35 - progress * 0.35}) translateY(${y}px)` };
      case "remotion-cross-zoom": return { opacity: progress, transform: `scale(${1.55 - progress * 0.55}) translateY(${y}px)` };
      case "remotion-linear-blur": return { filter: `blur(${from * 18}px)`, transform: `translateY(${y}px)` };
      case "remotion-blur-slide": return { filter: `blur(${from * 16}px)`, transform: `translateX(${from * 120}px) translateY(${y}px)` };
      case "remotion-film-burn": return { opacity: progress, filter: `brightness(${0.7 + progress * 0.3}) saturate(${1.5 - from * 0.5}) blur(${from * 8}px)`, transform: `translateY(${y}px)` };
      case "remotion-ripple": return { filter: `blur(${from * 5}px)`, transform: `skewX(${Math.sin(frame / 2) * from * 8}deg) translateY(${y}px)` };
      case "remotion-swap": return { transform: `rotateY(${from * 90}deg) translateY(${y}px)` };
      case "remotion-push-cut": return { transform: `translateX(${from * 260}px) translateY(${y}px)` };
      case "remotion-dreamy-zoom": return { opacity: progress, filter: `blur(${from * 12}px)`, transform: `scale(${1.25 - progress * 0.25}) rotate(${from * -3}deg) translateY(${y}px)` };
      case "remotion-book-flip": return { transformOrigin: "left center", transform: `rotateY(${from * -88}deg) translateY(${y}px)` };
      case "remotion-crosswarp": return { transform: `skewX(${from * 24}deg) scale(${1 + from * 0.12}) translateY(${y}px)` };
      case "remotion-zoom-blur": return { opacity: progress, filter: `blur(${from * 15}px)`, transform: `scale(${1.5 - progress * 0.5}) translateY(${y}px)` };
      default: return { transform: `translateY(${y}px)` };
    }
  })();

  return <AbsoluteFill style={{ backgroundColor: "#080b12", fontFamily, overflow: "hidden", perspective: 1200 }}>
    <OndaCameraShake active={effectId === "onda-camera-shake"} duration={24} intensity={4} seed={7}>
    {timeline && timelineVideoClips.length > 0
      ? timelineVideoClips.map((clip) => <Sequence key={clip.id} from={clip.startFrame} durationInFrames={clip.durationFrames} layout="none"><TimelineVideoClip clip={clip} transitionId={transitionId} footageFilter={footageFilter} /></Sequence>)
      : motionAssetPath && motionAssetMode === "replace"
      ? <Video src={staticFile(motionAssetPath)} loop={motionAssetLoop} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      : assetPath
      ? <Video src={staticFile(assetPath)} startFrom={trimStartFrame} endAt={trimEndFrame} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `contrast(${style.color.contrast}) saturate(${style.color.saturation})` }} />
      : <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", color: "#dce5f3", background: "radial-gradient(circle at 50% 35%, #293a58, #090d16 72%)" }}>
          <div style={{ fontSize: 26, letterSpacing: 8, color: "#8bb8ff" }}>VIDEO STUDIO</div>
          <div style={{ fontSize: 72, fontWeight: 800, marginTop: 24 }}>Your edit preview</div>
          <div style={{ fontSize: 24, color: "#a8b4c7", marginTop: 18 }}>Upload a source clip to begin</div>
        </AbsoluteFill>}
    {templateAssetPath && templateDurationFrames > 0 && <Sequence from={0} durationInFrames={templateDurationFrames}><OffthreadVideo src={staticFile(templateAssetPath)} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /></Sequence>}
    {motionAssetPath && motionAssetMode === "overlay" && <Video src={staticFile(motionAssetPath)} loop={motionAssetLoop} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: motionAssetOpacity, pointerEvents: "none" }} />}
    {styleOverlay}
    {title && effectId === "onda-blur-reveal" && <Sequence from={0} durationInFrames={Math.max(1, Math.floor(fps * 5))}><OndaBlurReveal text={title} color={style.visual?.titleColor ?? "#fff"} fontFamily={fontFamily} /></Sequence>}
    {title && effectId !== "onda-blur-reveal" && <Sequence from={0} durationInFrames={180}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 100, pointerEvents: "none" }}>
        <div style={{ ...transitionStyle, opacity: titleOpacity * progress, textAlign: "center", color: style.visual?.titleColor ?? "#fff", background: style.visual?.titleBackground ?? "transparent", borderLeft: style.visual?.titleBackground ? `5px solid ${styleAccent}` : undefined, padding: style.visual?.titleBackground ? "18px 28px" : undefined, fontSize: 88, lineHeight: 1.05, fontWeight: 800, textShadow: style.visual?.titleBackground ? "none" : "0 8px 38px #000c", maxWidth: "90%" }}>{title}</div>
        {subtitle && <div style={{ opacity: titleOpacity, marginTop: 28, color: style.visual?.titleColor ?? "#d7e5fb", fontSize: 30, letterSpacing: 3, textShadow: "0 3px 20px #000" }}>{subtitle}</div>}
      </AbsoluteFill>
    </Sequence>}
    {title && effectId === "lower-third" && <Sequence from={Math.max(0, Math.floor(fps * 1.5))} durationInFrames={Math.floor(fps * 5)}>
      <LowerThird name={title} role={subtitle || style.name} />
    </Sequence>}
    {title && effectId === "caption-pop" && <Sequence from={Math.max(0, Math.floor(fps * 1.5))} durationInFrames={Math.floor(fps * 3)}><CaptionPop text={title} /></Sequence>}
    {title && effectId === "local-glitch-text" && <Sequence from={Math.max(0, Math.floor(fps * 0.5))} durationInFrames={120}><GlitchText {...defaultGlitchTextProps} text={title} backgroundColor="transparent" fontSize={96} duration={4} /></Sequence>}
    {title && effectId === "local-kinetic-word-stack" && <Sequence from={Math.max(0, Math.floor(fps * 0.5))} durationInFrames={120}><KineticWordStack {...defaultKineticWordStackProps} words={title.split(/\s+/)} backgroundColor="transparent" textColor="#ffffff" /></Sequence>}
    {title && effectId === "local-lower-third-glass-card" && <Sequence from={Math.max(0, Math.floor(fps * 1.5))} durationInFrames={120}><LowerThirdGlassCard {...defaultLowerThirdGlassCardProps} backgroundColor="transparent" nameText={title} titleText={subtitle || style.name} /></Sequence>}
    {captions.map((cue, index) => <Sequence key={index} from={Math.max(0, cue.startFrame)} durationInFrames={Math.max(1, cue.endFrame - cue.startFrame)}>
      <CaptionPop text={cue.text} />
    </Sequence>)}
    {timeline && timelineAudioClips.length > 0 ? timelineAudioClips.map((clip) => <Sequence key={clip.id} from={clip.startFrame} durationInFrames={clip.durationFrames}><TimelineAudioClip clip={clip} /></Sequence>) : audioPath && <Audio src={staticFile(audioPath)} volume={0.32} />}
    </OndaCameraShake>
  </AbsoluteFill>;
};
