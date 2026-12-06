import React from "react";
import { Audio, Sequence, staticFile } from "remotion";

export const CC0AudioShowcase: React.FC = () => <>
  <Sequence from={0}><Audio src={staticFile("assets/audio/cc0/whoosh/fs-264777-swoosh.ogg")} volume={0.55} /></Sequence>
  <Sequence from={45}><Audio src={staticFile("assets/audio/cc0/pop/fs-447910-plop.ogg")} volume={0.8} /></Sequence>
  <Sequence from={90}><Audio src={staticFile("assets/audio/cc0/impact/kenney-impact-impactpunch-heavy-000.ogg")} volume={0.55} /></Sequence>
  <Sequence from={135}><Audio src={staticFile("assets/audio/cc0/transition/kenney-interface-maximize-005.ogg")} volume={0.65} /></Sequence>
  <Sequence from={180}><Audio src={staticFile("assets/audio/cc0/ambience/fs-329533-room-tone-in-an-apartment-livi.ogg")} volume={0.3} /></Sequence>
</>;
