import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { TRANSITION_LIBRARY } from "../../library/transitions";

const colors = ["#172b4d", "#563d7c", "#146356", "#873e36", "#25465b", "#6d4c41", "#34495e", "#5b3758"];

const Scene: React.FC<{ title: string; sub: string; color: string }> = ({ title, sub, color }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 12], [0.72, 1], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: color, justifyContent: "center", alignItems: "center", color: "#fff", fontFamily: "Inter", opacity, padding: 70 }}>
    <div style={{ fontSize: 22, letterSpacing: 7, textTransform: "uppercase", color: "#d6e5ff" }}>{sub}</div>
    <div style={{ fontSize: 86, fontWeight: 800, marginTop: 22, textAlign: "center" }}>{title}</div>
  </AbsoluteFill>;
};

export const TransitionDemo: React.FC = () => {
  const children: React.ReactNode[] = [
    <TransitionSeries.Sequence key="opening" durationInFrames={45}>
      <Scene title="TRANSITION GALLERY" sub="20 Remotion presentations" color="#101b2c" />
    </TransitionSeries.Sequence>
  ];

  TRANSITION_LIBRARY.forEach((transition, index) => {
    children.push(
      <TransitionSeries.Transition
        key={`transition-${transition.id}`}
        presentation={transition.factory() as never}
        timing={linearTiming({ durationInFrames: 8 })}
      />
    );
    children.push(
      <TransitionSeries.Sequence key={`scene-${transition.id}`} durationInFrames={45}>
        <Scene title={transition.label.toUpperCase()} sub={`${String(index + 1).padStart(2, "0")} / ${transition.category}`} color={colors[index % colors.length]!} />
      </TransitionSeries.Sequence>
    );
  });

  return <TransitionSeries>{children}</TransitionSeries>;
};
