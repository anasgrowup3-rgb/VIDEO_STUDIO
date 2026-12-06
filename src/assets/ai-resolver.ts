import type { EditBrief } from "../domain";
import { RESOURCE_REGISTRY, findResources, type StudioResource } from "./registry";

export type ResourceBundle = {
  fonts: StudioResource[];
  templates: StudioResource[];
  transitions: StudioResource[];
  textEffects: StudioResource[];
  audio: StudioResource[];
  spatial: StudioResource[];
  references: StudioResource[];
};

/** Resolves executable resources for an edit brief. Reference-only entries are never returned as applicable assets. */
export function resolveResourcesForEdit(brief: Pick<EditBrief, "platform" | "goal" | "tone" | "pacing" | "captions">): ResourceBundle {
  const executable = RESOURCE_REGISTRY.filter((resource) => resource.status === "bundled" || resource.status === "generated" || resource.status === "integrated-code");
  const byCategory = (category: StudioResource["category"]) => executable.filter((resource) => resource.category === category);
  const transitions = byCategory("transition");
  const textEffects = byCategory("text-effect");
  const audio = byCategory("audio");
  const spatial = byCategory("3d");
  const fonts = byCategory("font");
  const chosenText = brief.captions === "none" ? textEffects.filter((resource) => resource.id !== "caption-pop") : textEffects;
  const chosenAudio = brief.goal === "documentary" || brief.tone === "calm" ? audio.filter((resource) => resource.id.includes("ambient") || resource.id.includes("whoosh") || resource.id.includes("music")) : audio;
  return {
    fonts,
    templates: byCategory("template"),
    transitions: brief.pacing === "fast" || brief.pacing === "dynamic" ? transitions : transitions.filter((resource) => resource.id !== "remotion-flip"),
    textEffects: chosenText,
    audio: chosenAudio,
    spatial: brief.platform === "youtube" || brief.platform === "web" ? spatial : [],
    references: RESOURCE_REGISTRY.filter((resource) => resource.status === "reference-only")
  };
}

export function searchApplicableResources(query: string, category?: StudioResource["category"]): StudioResource[] {
  return findResources(query, category).filter((resource) => resource.status !== "reference-only" && resource.status !== "pending-verification");
}
