import React from "react";
import { Composition } from "remotion";
import { KineticTitle, WordReveal, CaptionPop } from "./effects/TextEffects.js";
import { TransitionDemo } from "./effects/TransitionDemo.js";

export const ResourceShowcase: React.FC = () => <React.Fragment>
  <Composition id="KineticTitle" component={KineticTitle} durationInFrames={90} fps={30} width={1920} height={1080} defaultProps={{ text: "MAKE IT MEMORABLE" }} />
  <Composition id="WordReveal" component={WordReveal} durationInFrames={120} fps={30} width={1920} height={1080} defaultProps={{ text: "Every frame tells a story" }} />
  <Composition id="CaptionPop" component={CaptionPop} durationInFrames={60} fps={30} width={1920} height={1080} defaultProps={{ text: "WATCH THIS" }} />
  <Composition id="TransitionDemo" component={TransitionDemo} durationInFrames={375} fps={30} width={1920} height={1080} />
</React.Fragment>;
