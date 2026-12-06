import type { EditBrief } from "../domain";
import { RESOURCE_REGISTRY, findResources, type StudioResource } from "./registry";

export type ResourceBundle = {
  fonts: StudioResource[];
  templates: StudioResource[];
  transitions: StudioResource[];
  textEffects: StudioResource[];
  audio: StudioResource[];
  spatial: StudioResource[];
  styles: StudioResource[];
  motionEffects: StudioResource[];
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
    styles: byCategory("style"),
    motionEffects: byCategory("motion-effect"),
    references: RESOURCE_REGISTRY.filter((resource) => resource.status === "reference-only")
  };
}

export function searchApplicableResources(query: string, category?: StudioResource["category"]): StudioResource[] {
  return findResources(query, category).filter((resource) => resource.status !== "reference-only" && resource.status !== "pending-verification");
}

export function recommendTemplateForEdit(brief: Pick<EditBrief, "platform" | "goal" | "tone" | "pacing" | "captions">): StudioResource {
  const shortForm = brief.platform === "tiktok" || brief.platform === "youtube-shorts" || brief.platform === "instagram-reels";
  const preferredId = shortForm
    ? brief.goal === "storytelling" || brief.goal === "documentary" ? "quote-shorts-mit" : "rendercomp-social-reel"
    : brief.goal === "education" ? "rendercomp-chapter-title"
    : brief.goal === "promotion" ? "rendercomp-end-card"
    : brief.goal === "recap" ? "rendercomp-whip-pan"
    : "rendercomp-split-screen";
  const recommended = RESOURCE_REGISTRY.find((resource) => resource.id === preferredId && resource.status === "integrated-code");
  if (!recommended) throw new Error(`No integrated template available for recommendation: ${preferredId}`);
  return recommended;
}


export type RecommendedResources = {
  fontId: string;
  transitionId: string;
  textEffectId: string;
  audioId?: string;
  templateId: string;
};

/** Chooses concrete executable assets for the brief; user selections can still override these defaults. */
export function recommendResourcesForEdit(brief: Pick<EditBrief, "platform" | "goal" | "tone" | "pacing" | "captions" | "music">): RecommendedResources {
  const fontId = brief.tone === "premium"
    ? "montserrat-variable"
    : brief.tone === "energetic" || brief.tone === "playful"
      ? "space-grotesk-variable"
      : brief.tone === "minimal"
        ? "inter-regular"
        : "inter-semibold";
  const transitionId = brief.pacing === "dynamic"
    ? "remotion-zoom-in-out"
    : brief.pacing === "fast"
      ? "remotion-slide"
      : brief.pacing === "slow"
        ? "remotion-dissolve"
        : "remotion-fade";
  const textEffectId = brief.captions !== "none"
    ? brief.pacing === "dynamic" ? "local-kinetic-word-stack" : "caption-pop"
    : brief.tone === "premium" ? "local-lower-third-glass-card" : "kinetic-title";
  const audioId = brief.music === "licensed-library"
    ? brief.tone === "energetic" || brief.pacing === "dynamic" ? "cc0-music-battle-loop" : "cc0-music-menu-loop"
    : undefined;
  const templateId = recommendTemplateForEdit(brief).id;
  return { fontId, transitionId, textEffectId, ...(audioId ? { audioId } : {}), templateId };
}
