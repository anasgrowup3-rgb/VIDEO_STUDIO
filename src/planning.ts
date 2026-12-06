import type { EditBrief, EditPlan, MediaAsset, MediaAnalysis } from "./domain";
import { getStyle } from "./styles/library";
import { recommendAudioForEdit, recommendFontForEdit, recommendTemplateForEdit, recommendTextEffectForEdit, recommendTransitionForEdit, resolveResourcesForEdit } from "./assets/ai-resolver";

export function createEditPlan(brief: EditBrief, assets: MediaAsset[], analysis?: MediaAnalysis): EditPlan {
  const style = getStyle(brief.styleId);
  if (!style) throw new Error(`Unknown style recipe: ${brief.styleId}`);
  const resourceBundle = resolveResourcesForEdit(brief);
  const recommendedTemplate = recommendTemplateForEdit(brief);
  const recommendedTransition = recommendTransitionForEdit(brief);
  const recommendedTextEffect = recommendTextEffectForEdit(brief);
  const recommendedFont = recommendFontForEdit(brief);
  const recommendedAudio = recommendAudioForEdit(brief);
  const steps: EditPlan["steps"] = [
    { id: "select-resources", action: "Resolve fonts, transitions, typography, audio, and spatial components from the executable resource library.", rationale: "Only bundled, generated, or integrated-code resources may be applied automatically.", status: "planned" },
    { id: "inspect-media", action: "Inspect media metadata, duration, frame rate, dimensions, and audio streams.", rationale: analysis ? "FFprobe metadata inspected; FFmpeg detected " + analysis.sceneChanges.length + " shot boundaries and " + analysis.silences.length + " silence ranges." : "Establish source constraints before editing.", status: analysis ? "done" : "planned" },
    { id: "transcribe", action: "Transcribe spoken audio with word-level timestamps when speech is present.", rationale: "Support accurate story structure and captions.", status: "planned" },
    { id: "select-story", action: "Select story beats while preserving all must-keep moments.", rationale: analysis ? "Source map contains " + (analysis.sceneChanges.length + 1) + " detected shots; " + analysis.silences.length + " quiet intervals are available for review." : "Align the narrative with the user goal and audience.", status: "planned" },
    { id: "assemble", action: `Assemble a ${style.name} edit using ${style.pacing} pacing and ${style.transition} transitions.`, rationale: style.description, status: "planned" },
    { id: "captions", action: `Prepare captions mode: ${brief.captions}.`, rationale: "Improve accessibility and silent-viewing comprehension.", status: "planned" },
    { id: "audio", action: `Prepare audio mix; music source: ${brief.music}.`, rationale: "Keep dialogue intelligible and respect media rights.", status: "planned" },
    { id: "render", action: `Render ${brief.outputWidth}x${brief.outputHeight} at ${brief.fps} fps.`, rationale: "Match the requested delivery format.", status: "planned" },
    { id: "quality-check", action: "Validate duration, dimensions, frame rate, audio peak/loudness, black frames, and output integrity.", rationale: "Catch technical defects before delivery.", status: "planned" }
  ];
  return { id: crypto.randomUUID(), brief, assets, ...(analysis ? { analysis } : {}), steps, createdAt: new Date().toISOString(), recommendedTemplateId: recommendedTemplate.id, recommendedTransitionId: recommendedTransition.id, recommendedTextEffectId: recommendedTextEffect.id, recommendedFontId: recommendedFont.id, recommendedAudioId: recommendedAudio?.id ?? null, resources: { fonts: resourceBundle.fonts.map((r) => r.id), templates: resourceBundle.templates.map((r) => r.id), transitions: resourceBundle.transitions.map((r) => r.id), textEffects: resourceBundle.textEffects.map((r) => r.id), audio: resourceBundle.audio.map((r) => r.id), spatial: resourceBundle.spatial.map((r) => r.id) } };
}