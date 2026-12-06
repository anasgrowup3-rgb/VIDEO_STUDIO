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

export function recommendTransitionForEdit(brief: Pick<EditBrief, "tone" | "pacing">): StudioResource {
  const id = brief.pacing === "fast" || brief.pacing === "dynamic"
    ? "remotion-push-cut"
    : brief.tone === "cinematic" || brief.tone === "documentary"
      ? "remotion-film-burn"
      : brief.tone === "calm" || brief.tone === "emotional"
        ? "remotion-fade"
        : "remotion-slide";
  const resource = RESOURCE_REGISTRY.find((item) => item.id === id && item.status === "integrated-code");
  if (!resource) throw new Error(`No integrated transition available: ${id}`);
  return resource;
}

export function recommendTextEffectForEdit(brief: Pick<EditBrief, "tone" | "captions">): StudioResource {
  const id = brief.captions === "karaoke" || brief.captions === "burned-in"
    ? "caption-pop"
    : brief.tone === "energetic"
      ? "rendercomp-effect-kinetic-word-stack"
      : brief.tone === "premium" || brief.tone === "documentary"
        ? "rendercomp-effect-lower-third-glass-card"
        : "kinetic-title";
  const resource = RESOURCE_REGISTRY.find((item) => item.id === id && item.status === "integrated-code");
  if (!resource) throw new Error(`No integrated text effect available: ${id}`);
  return resource;
}

export function recommendFontForEdit(brief: Pick<EditBrief, "tone">): StudioResource {
  const id = brief.tone === "premium"
    ? "manrope-variable"
    : brief.tone === "energetic" || brief.tone === "playful"
      ? "space-grotesk-variable"
      : brief.tone === "cinematic" || brief.tone === "documentary" || brief.tone === "emotional"
        ? "playfair-display-variable"
        : brief.tone === "calm"
          ? "lora-variable"
          : "inter-variable";
  const resource = RESOURCE_REGISTRY.find((item) => item.id === id && item.status === "bundled");
  if (!resource) throw new Error(`No bundled font available: ${id}`);
  return resource;
}

export function recommendAudioForEdit(brief: Pick<EditBrief, "music" | "tone" | "goal">): StudioResource | null {
  if (brief.music === "none") return null;
  const id = brief.tone === "calm" || brief.tone === "documentary" || brief.goal === "documentary"
    ? "audio-ambient-pulse"
    : "cc0-music-menu-loop";
  return RESOURCE_REGISTRY.find((item) => item.id === id && item.status !== "reference-only") ?? null;
}
