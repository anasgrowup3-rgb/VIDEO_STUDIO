import type { EditBrief, EditPlan, MediaAsset } from "./domain.js";
import { getStyle } from "./styles/library.js";

export function createEditPlan(brief: EditBrief, assets: MediaAsset[]): EditPlan {
  const style = getStyle(brief.styleId);
  if (!style) throw new Error(`Unknown style recipe: ${brief.styleId}`);
  const steps: EditPlan["steps"] = [
    { id: "inspect-media", action: "Inspect media metadata, duration, frame rate, dimensions, and audio streams.", rationale: "Establish source constraints before editing.", status: "planned" },
    { id: "transcribe", action: "Transcribe spoken audio with word-level timestamps when speech is present.", rationale: "Support accurate story structure and captions.", status: "planned" },
    { id: "select-story", action: "Select story beats while preserving all must-keep moments.", rationale: "Align the narrative with the user's goal and audience.", status: "planned" },
    { id: "assemble", action: `Assemble a ${style.name} edit using ${style.pacing} pacing and ${style.transition} transitions.`, rationale: style.description, status: "planned" },
    { id: "captions", action: `Prepare captions mode: ${brief.captions}.`, rationale: "Improve accessibility and silent-viewing comprehension.", status: "planned" },
    { id: "audio", action: `Prepare audio mix; music source: ${brief.music}.`, rationale: "Keep dialogue intelligible and respect media rights.", status: "planned" },
    { id: "render", action: `Render ${brief.outputWidth}x${brief.outputHeight} at ${brief.fps} fps.`, rationale: "Match the requested delivery format.", status: "planned" },
    { id: "quality-check", action: "Validate duration, dimensions, frame rate, audio peak/loudness, black frames, and output integrity.", rationale: "Catch technical defects before delivery.", status: "planned" }
  ];
  return { id: crypto.randomUUID(), brief, assets, steps, createdAt: new Date().toISOString() };
}