import React from "react";
import { Composition } from "remotion";
import "../assets/fonts";
import { RemotionRoot as RenderCompRoot } from "../../vendor/rendercomp/src/Root";
import { ResourceShowcase } from "./ResourceShowcase";
import { MainVideo, type MainVideoProps } from "./Video";
import { EditorVideo, type EditorVideoProps } from "./EditorVideo";
import { ProjectShowcase, type ProjectShowcaseProps } from "./ProjectShowcase";
import { FirstCinematicTikTok } from "./FirstCinematicTikTok";
import { AppNestScene1, AppNestScene2, AppNestScene3, AppNestScene4, AppNestScene5 } from "./AppNestPromoScenes";
import { ThreeDExplainer, type ThreeDExplainerProps } from "./ThreeDExplainer";
import { VliyanieNewCampaign } from "./VliyanieNewCampaign";
import { AppMChannelFilm } from "./AppMChannelFilm";
import { AppMProductionFilm } from "./AppMProductionFilm";
import { App1mV3 } from "./App1mV3";
import { App1mV4 } from "./App1mV4";

const defaultProps: MainVideoProps = {
  title: "Your story starts here",
  subtitle: "VIDEO_STUDIO",
  background: "#10131a",
  accent: "#8bb8ff"
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="AppMChannelFilm" component={AppMChannelFilm} durationInFrames={600} fps={30} width={1080} height={1920} />
    <Composition id="AppMProductionFilm" component={AppMProductionFilm} durationInFrames={660} fps={30} width={1080} height={1920} />
    <Composition id="App1mV3" component={App1mV3} durationInFrames={600} fps={30} width={1080} height={1920} />
    <Composition id="App1mV4" component={App1mV4} durationInFrames={600} fps={30} width={1080} height={1920} />
    <Composition id="VliyanieNewCampaign" component={VliyanieNewCampaign} durationInFrames={600} fps={30} width={1080} height={1920} />
    <Composition id="AppNestScene1" component={AppNestScene1} durationInFrames={150} fps={30} width={1080} height={1920} />
    <Composition id="AppNestScene2" component={AppNestScene2} durationInFrames={228} fps={30} width={1080} height={1920} />
    <Composition id="AppNestScene3" component={AppNestScene3} durationInFrames={258} fps={30} width={1080} height={1920} />
    <Composition id="AppNestScene4" component={AppNestScene4} durationInFrames={198} fps={30} width={1080} height={1920} />
    <Composition id="AppNestScene5" component={AppNestScene5} durationInFrames={138} fps={30} width={1080} height={1920} />
    <Composition id="FirstCinematicTikTok" component={FirstCinematicTikTok} durationInFrames={960} fps={30} width={1080} height={1920} />
    <Composition id="EditorVideo" component={EditorVideo} durationInFrames={900} fps={30} width={1920} height={1080}
      defaultProps={{ assetPath: "", durationSeconds: 30, outputWidth: 1920, outputHeight: 1080, fps: 30, title: "", subtitle: "", styleId: "cinematic-documentary", audioPath: "", fontFamily: "Inter", transitionId: "remotion-fade", effectId: "kinetic-title", trimStartFrame: 0, trimEndFrame: 900, captions: [], templateAssetPath: "", templateDurationFrames: 0 } satisfies EditorVideoProps}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, Math.ceil(props.durationSeconds * props.fps)), width: props.outputWidth, height: props.outputHeight, fps: props.fps })} />
    <Composition id="ThreeDExplainer" component={ThreeDExplainer} durationInFrames={900} fps={30} width={1080} height={1920}
      defaultProps={{ scenes: [{ id: "scene-1", index: 1, purpose: "hook", onScreenText: "Тема ролика", narration: "Объясняем главное простыми словами.", durationFrames: 900 }], outputWidth: 1080, outputHeight: 1920, fps: 30, showTextOverlays: false } satisfies ThreeDExplainerProps}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, props.scenes.reduce((sum, scene) => sum + scene.durationFrames, 0)), width: props.outputWidth, height: props.outputHeight, fps: props.fps })} />
    <Composition id="ProjectShowcase" component={ProjectShowcase} durationInFrames={720} fps={30} width={1080} height={1920}
      defaultProps={{ projectName: "Your Project", tagline: "A product worth discovering.", description: "Showcase your digital product.", features: ["Designed to help teams", "Built for real workflows", "Ready to explore"], sourceUrl: "example.com", screenshotPaths: [], audioPath: "", accentColor: "#8bb8ff", durationSeconds: 24, outputWidth: 1080, outputHeight: 1920, fps: 30 } satisfies ProjectShowcaseProps}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, Math.round(props.durationSeconds * props.fps)), width: props.outputWidth, height: props.outputHeight, fps: props.fps })} />
    <Composition id="Main" component={MainVideo} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={defaultProps} />
    <ResourceShowcase />
    <RenderCompRoot />
  </>
);
