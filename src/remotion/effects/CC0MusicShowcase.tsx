import React from "react";
import { Audio, Sequence, staticFile } from "remotion";

export const CC0MusicShowcase: React.FC = () => <>
  <Sequence from={0} durationInFrames={150}><Audio src={staticFile("assets/music/cc0/menu-loop.ogg")} volume={0.42} /></Sequence>
  <Sequence from={150} durationInFrames={150}><Audio src={staticFile("assets/music/cc0/battle-loop.ogg")} volume={0.38} /></Sequence>
</>;
