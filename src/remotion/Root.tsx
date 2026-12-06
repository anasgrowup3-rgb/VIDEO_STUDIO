import React from "react";
import { Composition } from "remotion";
import "../assets/fonts";
import { RemotionRoot as RenderCompRoot } from "../../vendor/rendercomp/src/Root";
import { ResourceShowcase } from "./ResourceShowcase";
import { MainVideo, type MainVideoProps } from "./Video";

const defaultProps: MainVideoProps = {
  title: "Your story starts here",
  subtitle: "VIDEO_STUDIO",
  background: "#10131a",
  accent: "#8bb8ff"
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Main" component={MainVideo} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={defaultProps} />
    <ResourceShowcase />
    <RenderCompRoot />
  </>
);
