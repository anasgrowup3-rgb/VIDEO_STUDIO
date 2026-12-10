import type { ComponentType } from "react";
import { createTransitionPresentation, type TransitionId } from "../library/transitions";
import { FONT_CATALOG } from "./font-catalog";
import { RESOURCE_REGISTRY } from "./registry";
import { OndaBlurReveal } from "../remotion/effects/OndaBlurReveal";
import { OndaCameraShake } from "../remotion/effects/OndaCameraShake";
import { KineticTitle, WordReveal, CaptionPop } from "../remotion/effects/TextEffects";
import { LowerThird, ParallaxCard, } from "../remotion/effects/SpatialEffects";
import { ThreeDScene } from "../remotion/effects/ThreeDScene";
import { GlitchText } from "../library/vendor/rendercomp/components/glitch-text/GlitchText";
import { KineticWordStack } from "../library/vendor/rendercomp/components/kinetic-word-stack/KineticWordStack";
import { LowerThirdGlassCard } from "../library/vendor/rendercomp/components/lower-third-glass-card/LowerThirdGlassCard";
import { CascadingText } from "../../vendor/curvable-motion/src/components/cascading-text";
import { CurvableTypes } from "../../vendor/curvable-motion/src/components/curvable-types";
import { PastePill } from "../../vendor/curvable-motion/src/components/paste-pill";
import { SlideReveal } from "../../vendor/curvable-motion/src/components/slide-reveal";
import { TextHover } from "../../vendor/curvable-motion/src/components/text-hover";
import { TextSwap } from "../../vendor/curvable-motion/src/components/text-swap";
import { Typewriter } from "../../vendor/curvable-motion/src/components/typewriter";

export type ResourceApplication =
  | { kind: "font"; family: string; weight: number; package: string }
  | { kind: "transition"; presentation: unknown }
  | { kind: "component"; component: ComponentType<any> }
  | { kind: "audio"; assetPath: string }
  | { kind: "template"; compositionId: string }
  | { kind: "style"; styleId: string }
  | { kind: "lut"; lutId: string };

const components: Record<string, ComponentType<any>> = {
  "kinetic-title": KineticTitle,
  "word-reveal": WordReveal,
  "caption-pop": CaptionPop,
  "lower-third": LowerThird,
  "parallax-card": ParallaxCard,
  "r3f-3d-scene": ThreeDScene,
  "local-glitch-text": GlitchText,
  "local-kinetic-word-stack": KineticWordStack,
  "local-lower-third-glass-card": LowerThirdGlassCard,
  "curvable-cascading-text": CascadingText,
  "curvable-types": CurvableTypes,
  "curvable-paste-pill": PastePill,
  "curvable-slide-reveal": SlideReveal,
  "curvable-text-hover": TextHover,
  "curvable-text-swap": TextSwap,
  "curvable-typewriter": Typewriter,
  "onda-blur-reveal": OndaBlurReveal,
  "onda-camera-shake": OndaCameraShake
};

/** Returns an executable application descriptor. External references and pending assets are rejected. */
export function resolveResourceApplication(resourceId: string): ResourceApplication {
  const resource = RESOURCE_REGISTRY.find((item) => item.id === resourceId);
  if (!resource) throw new Error(`Unknown resource: ${resourceId}`);
  if (resource.status === "reference-only" || resource.status === "pending-verification") {
    throw new Error(`Resource is not integrated and cannot be applied: ${resourceId}`);
  }
  if (resource.category === "style") return { kind: "style", styleId: resourceId };
  if (resource.category === "lut") return { kind: "lut", lutId: resourceId };
  if (resource.category === "font") {
    const font = FONT_CATALOG.find((item) => item.id === resourceId);
    if (!font) throw new Error(`Font metadata is missing: ${resourceId}`);
    return { kind: "font", family: font.family, weight: font.weight, package: font.package };
  }
  if (resource.category === "transition") {
    const transitionId = resourceId.replace(/^remotion-/, "") as TransitionId;
    return { kind: "transition", presentation: createTransitionPresentation(transitionId) };
  }
  if (resource.category === "text-effect" || resource.category === "3d" || resource.category === "motion-effect") {
    const component = components[resourceId];
    if (!component) throw new Error(`Component implementation is missing: ${resourceId}`);
    return { kind: "component", component };
  }
  if (resource.category === "audio") {
    const match = resource.apply.match(/staticFile\('([^']+)'\)/);
    if (!match) throw new Error(`Audio asset path is missing: ${resourceId}`);
    return { kind: "audio", assetPath: match[1]! };
  }
  if (resource.category === "template") {
    if (!resource.testComposition) throw new Error(`Template composition is missing: ${resourceId}`);
    return { kind: "template", compositionId: resource.testComposition };
  }
  throw new Error(`Unsupported resource category: ${resource.category}`);
}
