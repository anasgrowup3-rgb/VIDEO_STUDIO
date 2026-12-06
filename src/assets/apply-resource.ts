import type { ComponentType } from "react";
import { fade } from "@remotion/transitions/fade";
import { flip } from "@remotion/transitions/flip";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { FONT_CATALOG } from "./fonts";
import { RESOURCE_REGISTRY } from "./registry";
import { KineticTitle, WordReveal, CaptionPop } from "../remotion/effects/TextEffects";
import { LowerThird, ParallaxCard, } from "../remotion/effects/SpatialEffects";
import { ThreeDScene } from "../remotion/effects/ThreeDScene";

export type ResourceApplication =
  | { kind: "font"; family: string; weight: number; package: string }
  | { kind: "transition"; presentation: ReturnType<typeof fade> | ReturnType<typeof slide> | ReturnType<typeof wipe> | ReturnType<typeof flip> }
  | { kind: "component"; component: ComponentType<any> }
  | { kind: "audio"; assetPath: string }
  | { kind: "template"; compositionId: string };

const transitions = {
  "remotion-fade": () => fade(),
  "remotion-slide": () => slide({ direction: "from-right" }),
  "remotion-wipe": () => wipe(),
  "remotion-flip": () => flip()
};

const components: Record<string, ComponentType<any>> = {
  "kinetic-title": KineticTitle,
  "word-reveal": WordReveal,
  "caption-pop": CaptionPop,
  "lower-third": LowerThird,
  "parallax-card": ParallaxCard,
  "r3f-3d-scene": ThreeDScene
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
    const factory = transitions[resourceId as keyof typeof transitions];
    if (!factory) throw new Error(`Transition implementation is missing: ${resourceId}`);
    return { kind: "transition", presentation: factory() };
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
