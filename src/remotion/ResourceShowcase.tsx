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
import { BulbBg, BulbBgDefaults, BulbBgMeta, computeBulbDuration } from "../../vendor/curvable-motion/src/components/bulb-bg";
import { CascadingText, CascadingTextDefaults, CascadingTextMeta, computeCascadingTextDuration } from "../../vendor/curvable-motion/src/components/cascading-text";
import { CurvableTypes, CurvableTypesDefaults, CurvableTypesMeta, computeCurvableTypesDuration } from "../../vendor/curvable-motion/src/components/curvable-types";
import { EllipseBloom, EllipseBloomDefaults, EllipseBloomMeta, computeEllipseBloomDuration } from "../../vendor/curvable-motion/src/components/ellipse-bloom";
import { PastePill, PastePillDefaults, PastePillMeta, computePastePillDuration } from "../../vendor/curvable-motion/src/components/paste-pill";
import { SlideReveal, SlideRevealDefaults, SlideRevealMeta, computeSlideRevealDuration } from "../../vendor/curvable-motion/src/components/slide-reveal";
import { TextHover, TextHoverDefaults, TextHoverMeta, computeTextHoverDuration } from "../../vendor/curvable-motion/src/components/text-hover";
import { TextSwap, TextSwapDefaults, TextSwapMeta, computeTextSwapDuration } from "../../vendor/curvable-motion/src/components/text-swap";
import { TwoDropsBg, TwoDropsBgDefaults, TwoDropsBgMeta, computeTwoDropsDuration } from "../../vendor/curvable-motion/src/components/two-drops-bg";
import { Typewriter, TypewriterDefaults, TypewriterMeta, computeTypewriterDuration } from "../../vendor/curvable-motion/src/components/typewriter";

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
  <Composition id="CurvableBulbBg" component={BulbBg} durationInFrames={computeBulbDuration(BulbBgDefaults)} fps={BulbBgMeta.fps} width={BulbBgMeta.width} height={BulbBgMeta.height} defaultProps={BulbBgDefaults} />
  <Composition id="CurvableCascadingText" component={CascadingText} durationInFrames={computeCascadingTextDuration({ text: CascadingTextDefaults.text, fadeDuration: CascadingTextDefaults.fadeDuration })} fps={CascadingTextMeta.fps} width={CascadingTextMeta.width} height={CascadingTextMeta.height} defaultProps={CascadingTextDefaults} />
  <Composition id="CurvableTypes" component={CurvableTypes} durationInFrames={computeCurvableTypesDuration()} fps={CurvableTypesMeta.fps} width={CurvableTypesMeta.width} height={CurvableTypesMeta.height} defaultProps={CurvableTypesDefaults} />
  <Composition id="CurvableEllipseBloom" component={EllipseBloom} durationInFrames={computeEllipseBloomDuration()} fps={EllipseBloomMeta.fps} width={EllipseBloomMeta.width} height={EllipseBloomMeta.height} defaultProps={EllipseBloomDefaults} />
  <Composition id="CurvablePastePill" component={PastePill} durationInFrames={computePastePillDuration()} fps={PastePillMeta.fps} width={PastePillMeta.width} height={PastePillMeta.height} defaultProps={PastePillDefaults} />
  <Composition id="CurvableSlideReveal" component={SlideReveal} durationInFrames={computeSlideRevealDuration({ startDelayFrames: SlideRevealDefaults.startDelayFrames, totalFrames: SlideRevealDefaults.totalFrames, holdFrames: SlideRevealDefaults.holdFrames })} fps={SlideRevealMeta.fps} width={SlideRevealMeta.width} height={SlideRevealMeta.height} defaultProps={SlideRevealDefaults} />
  <Composition id="CurvableTextHover" component={TextHover} durationInFrames={computeTextHoverDuration()} fps={TextHoverMeta.fps} width={TextHoverMeta.width} height={TextHoverMeta.height} defaultProps={TextHoverDefaults} />
  <Composition id="CurvableTextSwap" component={TextSwap} durationInFrames={computeTextSwapDuration()} fps={TextSwapMeta.fps} width={TextSwapMeta.width} height={TextSwapMeta.height} defaultProps={TextSwapDefaults} />
  <Composition id="CurvableTwoDropsBg" component={TwoDropsBg} durationInFrames={computeTwoDropsDuration({ infiniteLoop: TwoDropsBgDefaults.infiniteLoop, loops: TwoDropsBgDefaults.loops, lapPeriod: TwoDropsBgDefaults.lapPeriod, fps: TwoDropsBgMeta.fps })} fps={TwoDropsBgMeta.fps} width={TwoDropsBgMeta.width} height={TwoDropsBgMeta.height} defaultProps={TwoDropsBgDefaults} />
  <Composition id="CurvableTypewriter" component={Typewriter} durationInFrames={computeTypewriterDuration({ text: TypewriterDefaults.text, framesPerChar: TypewriterDefaults.framesPerChar, fadeFrames: TypewriterDefaults.fadeFrames, startDelayFrames: TypewriterDefaults.startDelayFrames, holdFrames: TypewriterDefaults.holdFrames })} fps={TypewriterMeta.fps} width={TypewriterMeta.width} height={TypewriterMeta.height} defaultProps={TypewriterDefaults} />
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
