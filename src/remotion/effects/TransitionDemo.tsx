import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";

const Scene: React.FC<{ title: string; sub: string; color: string }> = ({ title, sub, color }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 12], [0.75, 1], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: color, justifyContent: "center", alignItems: "center", color: "#fff", fontFamily: "Inter", opacity }}>
    <div style={{ fontSize: 24, letterSpacing: 8, textTransform: "uppercase" }}>{sub}</div>
    <div style={{ fontSize: 104, fontWeight: 800, marginTop: 22 }}>{title}</div>
  </AbsoluteFill>;
};

export const TransitionDemo: React.FC = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence durationInFrames={75}><Scene title="FADE" sub="Transition 01" color="#172b4d" /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 20 })} />
    <TransitionSeries.Sequence durationInFrames={75}><Scene title="SLIDE" sub="Transition 02" color="#563d7c" /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: 20 })} />
    <TransitionSeries.Sequence durationInFrames={75}><Scene title="WIPE" sub="Transition 03" color="#146356" /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={wipe()} timing={linearTiming({ durationInFrames: 20 })} />
    <TransitionSeries.Sequence durationInFrames={75}><Scene title="FLIP" sub="Transition 04" color="#873e36" /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={flip()} timing={linearTiming({ durationInFrames: 20 })} />
    <TransitionSeries.Sequence durationInFrames={75}><Scene title="DONE" sub="VIDEO STUDIO" color="#242933" /></TransitionSeries.Sequence>
  </TransitionSeries>
);
