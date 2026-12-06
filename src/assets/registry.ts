import { FONT_CATALOG } from "./fonts.js";

export type ResourceStatus = "bundled" | "generated" | "integrated-code" | "reference-only" | "pending-verification";
export type StudioResource = { id: string; name: string; category: "font" | "transition" | "text-effect" | "template" | "audio" | "3d"; status: ResourceStatus; license: string; source: string; apply: string; testComposition?: string };

export const RESOURCE_REGISTRY: StudioResource[] = [
  ...FONT_CATALOG.map((font) => ({ id: font.id, name: `${font.family} ${font.weight}`, category: "font" as const, status: "bundled" as const, license: font.license, source: font.source, apply: `font-family: '${font.family}'` })),
  { id: "remotion-fade", name: "Fade transition", category: "transition", status: "integrated-code", license: "Remotion license (free license eligibility / company license terms apply)", source: "https://www.remotion.dev/docs/transitions", apply: "TransitionSeries.Transition presentation={fade()}", testComposition: "TransitionDemo" },
  { id: "remotion-slide", name: "Slide transition", category: "transition", status: "integrated-code", license: "Remotion license (free license eligibility / company license terms apply)", source: "https://www.remotion.dev/docs/transitions", apply: "TransitionSeries.Transition presentation={slide()}", testComposition: "TransitionDemo" },
  { id: "remotion-wipe", name: "Wipe transition", category: "transition", status: "integrated-code", license: "Remotion license (free license eligibility / company license terms apply)", source: "https://www.remotion.dev/docs/transitions", apply: "TransitionSeries.Transition presentation={wipe()}", testComposition: "TransitionDemo" },
  { id: "remotion-flip", name: "Flip transition", category: "transition", status: "integrated-code", license: "Remotion license (free license eligibility / company license terms apply)", source: "https://www.remotion.dev/docs/transitions", apply: "TransitionSeries.Transition presentation={flip()}", testComposition: "TransitionDemo" },
  { id: "kinetic-title", name: "Kinetic title", category: "text-effect", status: "integrated-code", license: "Project code", source: "src/remotion/effects/TextEffects.tsx", apply: "TextEffects['kinetic-title']", testComposition: "KineticTitle" },
  { id: "word-reveal", name: "Word reveal", category: "text-effect", status: "integrated-code", license: "Project code", source: "src/remotion/effects/TextEffects.tsx", apply: "TextEffects['word-reveal']", testComposition: "WordReveal" },
  { id: "caption-pop", name: "Caption pop", category: "text-effect", status: "integrated-code", license: "Project code", source: "src/remotion/effects/TextEffects.tsx", apply: "TextEffects['caption-pop']", testComposition: "CaptionPop" },
  { id: "parallax-card", name: "3D parallax glass card", category: "3d", status: "integrated-code", license: "Project code", source: "src/remotion/effects/SpatialEffects.tsx", apply: "ParallaxCard", testComposition: "ParallaxCard" },
  { id: "lower-third", name: "Animated lower third", category: "text-effect", status: "integrated-code", license: "Project code", source: "src/remotion/effects/SpatialEffects.tsx", apply: "LowerThird", testComposition: "LowerThird" },
  { id: "audio-ui-click", name: "Original UI click SFX", category: "audio", status: "generated", license: "Original project-generated asset", source: "scripts/generate-audio-assets.mjs", apply: "Audio src={staticFile('assets/audio/ui-click.wav')}", testComposition: "AudioSfxShowcase" },
  { id: "audio-soft-pop", name: "Original soft pop SFX", category: "audio", status: "generated", license: "Original project-generated asset", source: "scripts/generate-audio-assets.mjs", apply: "Audio src={staticFile('assets/audio/soft-pop.wav')}", testComposition: "AudioSfxShowcase" },
  { id: "audio-impact", name: "Original cinematic impact SFX", category: "audio", status: "generated", license: "Original project-generated asset", source: "scripts/generate-audio-assets.mjs", apply: "Audio src={staticFile('assets/audio/cinematic-impact.wav')}", testComposition: "AudioSfxShowcase" },
  { id: "audio-whoosh", name: "Original transition whoosh SFX", category: "audio", status: "generated", license: "Original project-generated asset", source: "scripts/generate-audio-assets.mjs", apply: "Audio src={staticFile('assets/audio/transition-whoosh.wav')}", testComposition: "AudioSfxShowcase" },
  { id: "audio-ambient-pulse", name: "Original ambient pulse bed", category: "audio", status: "generated", license: "Original project-generated asset", source: "scripts/generate-audio-assets.mjs", apply: "Audio src={staticFile('assets/audio/ambient-pulse.wav')}", testComposition: "AudioSfxShowcase" },
  { id: "remotion-template-index", name: "Official Remotion template catalog", category: "template", status: "reference-only", license: "Per-template license; verify upstream", source: "https://www.remotion.dev/docs/resources", apply: "Select an upstream template and review its license before import." },
  { id: "polyhaven-cc0-library", name: "Poly Haven 3D assets", category: "3d", status: "reference-only", license: "CC0 1.0", source: "https://polyhaven.com/license", apply: "Download individual model/HDRI/texture assets and import after format and size checks." },
  { id: "kenney-audio-library", name: "Kenney audio packs", category: "audio", status: "reference-only", license: "CC0 per pack; verify included LICENSE.txt", source: "https://kenney.nl/support", apply: "Download a pack and copy only files with verified CC0 pack license." }
];

export function findResources(query: string, category?: StudioResource["category"]): StudioResource[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return RESOURCE_REGISTRY.filter((resource) => (!category || resource.category === category) && terms.every((term) => `${resource.id} ${resource.name} ${resource.category} ${resource.apply}`.toLowerCase().includes(term)));
}
