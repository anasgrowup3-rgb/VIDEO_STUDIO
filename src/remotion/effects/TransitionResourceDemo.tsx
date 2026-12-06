import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { createTransitionPresentation, type TransitionId } from "../../library/transitions";

export type TransitionResourceDemoProps = { transitionId: TransitionId };

const ColorScene: React.FC<{ label: string; color: string }> = ({ label, color }) => (
  <AbsoluteFill style={{ background: color, color: "#fff", alignItems: "center", justifyContent: "center", fontFamily: "Inter, sans-serif" }}>
    <div style={{ fontSize: 28, letterSpacing: 8, opacity: 0.8 }}>VIDEO STUDIO · TRANSITION LIBRARY</div>
    <div style={{ fontSize: 110, fontWeight: 800, marginTop: 24 }}>{label}</div>
  </AbsoluteFill>
);

/** Renders one real upstream Remotion presentation between two independently rendered scenes. */
export const TransitionResourceDemo: React.FC<TransitionResourceDemoProps> = ({ transitionId }) => {
  const { width, height } = useVideoConfig();
  return (
  <TransitionSeries>
    <TransitionSeries.Sequence durationInFrames={60}>
      <ColorScene label="SCENE A" color="#152c4c" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition
      presentation={createTransitionPresentation(transitionId, { width, height }) as never}
      timing={linearTiming({ durationInFrames: 24 })}
    />
    <TransitionSeries.Sequence durationInFrames={60}>
      <ColorScene label="SCENE B" color="#7b3546" />
    </TransitionSeries.Sequence>
  </TransitionSeries>
  );
};
