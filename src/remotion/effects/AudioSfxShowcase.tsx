import React from "react";
import { Audio, Sequence, staticFile } from "remotion";

export const AudioSfxShowcase: React.FC = () => <>
  <Sequence from={0}><Audio src={staticFile("assets/audio/ui-click.wav")} volume={0.8} /></Sequence>
  <Sequence from={45}><Audio src={staticFile("assets/audio/soft-pop.wav")} volume={0.75} /></Sequence>
  <Sequence from={90}><Audio src={staticFile("assets/audio/cinematic-impact.wav")} volume={0.65} /></Sequence>
  <Sequence from={135}><Audio src={staticFile("assets/audio/transition-whoosh.wav")} volume={0.7} /></Sequence>
  <Sequence from={180}><Audio src={staticFile("assets/audio/ambient-pulse.wav")} volume={0.35} /></Sequence>
</>;
