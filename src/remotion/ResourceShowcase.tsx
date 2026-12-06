import React from "react";
import { Composition } from "remotion";
import { KineticTitle, WordReveal, CaptionPop } from "./effects/TextEffects";
import { TransitionDemo } from "./effects/TransitionDemo";
import { ParallaxCard, LowerThird } from "./effects/SpatialEffects";
import { AudioSfxShowcase } from "./effects/AudioSfxShowcase";
import { QuoteShorts } from "./templates/QuoteShorts";
import { ThreeDScene } from "./effects/ThreeDScene";
import { CC0AudioShowcase } from "./effects/CC0AudioShowcase";
import { CC0MusicShowcase } from "./effects/CC0MusicShowcase";
import { KenneyJinglesShowcase } from "./effects/KenneyJinglesShowcase";
import { TransitionResourceDemo } from "./effects/TransitionResourceDemo";
import { TRANSITION_LIBRARY } from "../library/transitions";
import { FontShowcase } from "./effects/FontShowcase";
import { BokehCircles, defaultBokehCirclesProps } from "../library/vendor/rendercomp/components/bokeh-circles/BokehCircles";
import { CardFlipTransition, defaultCardFlipTransitionProps } from "../library/vendor/rendercomp/components/card-flip-transition/CardFlipTransition";
import { GlitchText, defaultGlitchTextProps } from "../library/vendor/rendercomp/components/glitch-text/GlitchText";
import { KineticWordStack, defaultKineticWordStackProps } from "../library/vendor/rendercomp/components/kinetic-word-stack/KineticWordStack";
import { LowerThirdGlassCard, defaultLowerThirdGlassCardProps } from "../library/vendor/rendercomp/components/lower-third-glass-card/LowerThirdGlassCard";
import { SlideWipe, defaultSlideWipeProps } from "../library/vendor/rendercomp/components/slide-wipe/SlideWipe";
import { SocialReel, defaultSocialReelProps } from "../library/vendor/rendercomp/components/social-reel/SocialReel";

export const ResourceShowcase: React.FC = () => <React.Fragment>
  <Composition id="LocalBokehCircles" component={BokehCircles} durationInFrames={150} fps={30} width={1920} height={1080} defaultProps={defaultBokehCirclesProps} />
  <Composition id="LocalCardFlipTransition" component={CardFlipTransition} durationInFrames={120} fps={30} width={1920} height={1080} defaultProps={defaultCardFlipTransitionProps} />
  <Composition id="LocalGlitchText" component={GlitchText} durationInFrames={120} fps={30} width={1920} height={1080} defaultProps={defaultGlitchTextProps} />
  <Composition id="LocalKineticWordStack" component={KineticWordStack} durationInFrames={120} fps={30} width={1920} height={1080} defaultProps={defaultKineticWordStackProps} />
  <Composition id="LocalLowerThirdGlassCard" component={LowerThirdGlassCard} durationInFrames={120} fps={30} width={1920} height={1080} defaultProps={defaultLowerThirdGlassCardProps} />
  <Composition id="LocalSlideWipe" component={SlideWipe} durationInFrames={120} fps={30} width={1920} height={1080} defaultProps={defaultSlideWipeProps} />
  <Composition id="LocalSocialReel" component={SocialReel} durationInFrames={150} fps={30} width={1920} height={1080} defaultProps={defaultSocialReelProps} />
  <Composition id="FontShowcase" component={FontShowcase} durationInFrames={60} fps={30} width={1920} height={1080} />
  <Composition id="KineticTitle" component={KineticTitle} durationInFrames={90} fps={30} width={1920} height={1080} defaultProps={{ text: "MAKE IT MEMORABLE" }} />
  <Composition id="WordReveal" component={WordReveal} durationInFrames={120} fps={30} width={1920} height={1080} defaultProps={{ text: "Every frame tells a story" }} />
  <Composition id="CaptionPop" component={CaptionPop} durationInFrames={60} fps={30} width={1920} height={1080} defaultProps={{ text: "WATCH THIS" }} />
  <Composition id="TransitionDemo" component={TransitionDemo} durationInFrames={785} fps={30} width={1920} height={1080} />
  {TRANSITION_LIBRARY.map((transition) => <Composition key={transition.id} id={`Transition-remotion-${transition.id}`} component={TransitionResourceDemo} durationInFrames={96} fps={30} width={1920} height={1080} defaultProps={{ transitionId: transition.id }} />)}
  <Composition id="ParallaxCard" component={ParallaxCard} durationInFrames={150} fps={30} width={1920} height={1080} defaultProps={{ title: "Beyond the frame", description: "Reusable 3D spatial motion built with React and Remotion." }} />
  <Composition id="LowerThird" component={LowerThird} durationInFrames={180} fps={30} width={1920} height={1080} defaultProps={{ name: "Alex Morgan", role: "Creative Director" }} />
  <Composition id="AudioSfxShowcase" component={AudioSfxShowcase} durationInFrames={240} fps={30} width={1920} height={1080} />
  <Composition id="QuoteShorts" component={QuoteShorts} durationInFrames={420} fps={30} width={1080} height={1920} defaultProps={{ quote: "Small steps every day lead to extraordinary results.", author: "Your Name", source: "A note to remember", cta: "FOLLOW FOR MORE", theme: "midnight" }} />
  <Composition id="ThreeDScene" component={ThreeDScene} durationInFrames={180} fps={30} width={1920} height={1080} />
  <Composition id="CC0AudioShowcase" component={CC0AudioShowcase} durationInFrames={240} fps={30} width={1920} height={1080} />
  <Composition id="CC0MusicShowcase" component={CC0MusicShowcase} durationInFrames={300} fps={30} width={1920} height={1080} />
  <Composition id="KenneyJinglesShowcase" component={KenneyJinglesShowcase} durationInFrames={225} fps={30} width={1920} height={1080} />
</React.Fragment>;
