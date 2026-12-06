import React from "react";
import { Audio, Sequence, staticFile } from "remotion";

export const KenneyJinglesShowcase: React.FC = () => <>
  <Sequence from={0}><Audio src={staticFile("assets/music/cc0/kenney-jingles/8-bit-jingles/jingles_nes_0.ogg")} volume={0.6} /></Sequence>
  <Sequence from={45}><Audio src={staticFile("assets/music/cc0/kenney-jingles/hit-jingles/jingles_hit_0.ogg")} volume={0.6} /></Sequence>
  <Sequence from={90}><Audio src={staticFile("assets/music/cc0/kenney-jingles/pizzicato-jingles/jingles_pizzi_0.ogg")} volume={0.6} /></Sequence>
  <Sequence from={135}><Audio src={staticFile("assets/music/cc0/kenney-jingles/sax-jingles/jingles_sax_0.ogg")} volume={0.6} /></Sequence>
  <Sequence from={180}><Audio src={staticFile("assets/music/cc0/kenney-jingles/steel-jingles/jingles_steel_0.ogg")} volume={0.6} /></Sequence>
</>;
