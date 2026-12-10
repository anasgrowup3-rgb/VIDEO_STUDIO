# One-prompt 3D Explainer vertical slice

## What is implemented

The AI Video workflow accepts one natural-language prompt, expands it into an editable Russian script using deterministic local rules, creates a structured Scene Plan with the existing Hook Recipes and the `3d-explainer` Style Profile, renders a real H.264 scene asset locally with Remotion/Three.js, maps that asset into the existing V1 video track, previews it through the existing EditorVideo composition, and exports through the existing `POST /api/render` endpoint.

The generated 3D studio contains a reusable block/voxel-style host, chair, desk, monitor, lamp, shelf, plant and a small desk mascot. The same host geometry and palette are reused across scene shots. Camera framing changes between wide, medium, detail and side shots. Scene headings and narration text are editable and are rendered as text overlays in the final editor composition.

The generated scene MP4 is stored under `public/uploads` and receives a real filename `assetId`. Timeline clips refer to that file and use source-frame offsets. The existing Render API's `assetId` requirement has not been removed or bypassed.

## Honest capability boundaries

- Prompt-to-script and scene planning currently use deterministic rules. They are not an LLM and do not call an AI model.
- The 3D host is a locally rendered procedural low-poly/block character, not an AI-generated character, rigged animation asset, or character-generation platform.
- The same character geometry is reused across shots; there is no character identity training or generative image/video provider.
- Scene narration is saved as editable text. Speech synthesis and synchronized spoken dialogue are not included in this stage.
- The vertical slice does not search stock footage or automatically select external assets.
- 3D Explainer is the only style with an automatic visual renderer in this stage. Cinematic, Documentary, Dynamic TikTok, Kinetic Typography and Personal Camera remain available as style/manual-editing directions but still need real user media or future dedicated renderers.
- Music can be added on the existing independent audio track; no music is fabricated by the prompt workflow.
- The attached visual reference was not available in the repository/chat file context during implementation. The profile follows the written characteristics in the product request; visual parity with the reference has not been asserted.

## Manual editing

Manual Editor remains in the same application and continues to use the existing upload API, multi-track timeline, clip editing, captions, audio, transitions, effects, LUTs, FrameJam, Onda, Opus Motion and existing render API. The AI workflow creates a real source asset first, then uses the same timeline and renderer rather than a parallel editor.

## Local verification

Run `npm run build`, `npm run ui:build`, `npm test`, and `npm run test:scene-plan-e2e`. The E2E test creates the procedural 3D source through the production API, checks it with FFprobe, saves/reopens a project, preserves an independent audio clip, renders through the existing API, checks final H.264/AAC metadata and fully decodes the output with FFmpeg.
