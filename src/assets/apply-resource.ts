import type { ComponentType } from "react";
import { createTransitionPresentation, type TransitionId } from "../library/transitions";
import { FONT_CATALOG } from "./fonts";
import { RESOURCE_REGISTRY } from "./registry";
import { KineticTitle, WordReveal, CaptionPop } from "../remotion/effects/TextEffects";
import { LowerThird, ParallaxCard, } from "../remotion/effects/SpatialEffects";
import { ThreeDScene } from "../remotion/effects/ThreeDScene";
import { KineticWordStack } from "../library/vendor/rendercomp/components/kinetic-word-stack/KineticWordStack";
import { LowerThirdGlassCard } from "../library/vendor/rendercomp/components/lower-third-glass-card/LowerThirdGlassCard";
import { GlitchText } from "../library/vendor/rendercomp/components/glitch-text/GlitchText";

export type ResourceApplication =
  | { kind: "font"; family: string; weight: number; package: string }
  | { kind: "transition"; presentation: unknown }
  | { kind: "component"; component: ComponentType<any> }
  | { kind: "audio"; assetPath: string }
  | { kind: "template"; compositionId: string };

const components: Record<string, ComponentType<any>> = {
  "kinetic-title": KineticTitle,
  "word-reveal": WordReveal,
  "caption-pop": CaptionPop,
  "lower-third": LowerThird,
  "parallax-card": ParallaxCard,
  "r3f-3d-scene": ThreeDScene,
  "rendercomp-effect-kinetic-word-stack": KineticWordStack,
  "rendercomp-effect-lower-third-glass-card": LowerThirdGlassCard,
  "rendercomp-effect-glitch-text": GlitchText
};

/** Returns an executable application descriptor. External references and pending assets are rejected. */
export function resolveResourceApplication(resourceId: string): ResourceApplication {
  const resource = RESOURCE_REGISTRY.find((item) => item.id === resourceId);
  if (!resource) throw new Error(`Unknown resource: ${resourceId}`);
  if (resource.status === "reference-only" || resource.status === "pending-verification") {
    throw new Error(`Resource is not integrated and cannot be applied: ${resourceId}`);
  }
  if (resource.category === "font") {
    const font = FONT_CATALOG.find((item) => item.id === resourceId);
    if (!font) throw new Error(`Font metadata is missing: ${resourceId}`);
    return { kind: "font", family: font.family, weight: font.weight, package: font.package };
  }
  if (resource.category === "transition") {
    const transitionId = resourceId.replace(/^remotion-/, "") as TransitionId;
    return { kind: "transition", presentation: createTransitionPresentation(transitionId) };
  }
  if (resource.category === "text-effect" || resource.category === "3d") {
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
