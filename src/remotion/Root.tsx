import React from "react";
import { Composition } from "remotion";
import "../assets/fonts";
import { RemotionRoot as RenderCompRoot } from "../../vendor/rendercomp/src/Root";
import { ResourceShowcase } from "./ResourceShowcase";
import { MainVideo, type MainVideoProps } from "./Video";
import { EditorVideo, type EditorVideoProps } from "./EditorVideo";

const defaultProps: MainVideoProps = {
  title: "Your story starts here",
  subtitle: "VIDEO_STUDIO",
  background: "#10131a",
  accent: "#8bb8ff"
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="EditorVideo"
      component={EditorVideo}
      durationInFrames={900}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ assetPath: "", durationSeconds: 30, outputWidth: 1920, outputHeight: 1080, fps: 30, title: "", subtitle: "", styleId: "cinematic-documentary", audioPath: "", fontFamily: "Inter", transitionId: "remotion-fade", effectId: "kinetic-title", trimStartFrame: 0, trimEndFrame: 900, captions: [], templateAssetPath: "", templateDurationFrames: 0 } satisfies EditorVideoProps}
      calculateMetadata={({ props }) => ({
        durationInFrames: Math.max(1, Math.ceil(props.durationSeconds * props.fps)),
        width: props.outputWidth,
        height: props.outputHeight,
        fps: props.fps
      })}
    />
    <Composition id="Main" component={MainVideo} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={defaultProps} />
    <ResourceShowcase />
    <RenderCompRoot />
  </>
);
