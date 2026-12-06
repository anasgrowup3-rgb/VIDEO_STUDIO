# VIDEO_STUDIO

AI-assisted, interview-led video editing workspace.

## Core workflow
1. Inspect media metadata and create a shot/transcript analysis record.
2. Interview the user about platform, audience, intent, pacing, tone, references, and constraints.
3. Resolve answers into a typed edit brief and a style profile from the local style library.
4. Build a deterministic edit plan; preserve source assets and keep all edits non-destructive.
5. Render through Remotion; use FFmpeg/ffprobe for probing, media preparation, audio normalization, and final validation.
6. Run automated technical QA and produce a human-readable report.

## Requirements
- Node.js 20+
- FFmpeg and ffprobe available on PATH for real media processing
- Install dependencies with `npm install`

## Commands
- `npm run dev` — Remotion Studio
- `npm run build` — TypeScript check
- `npm test` — unit tests
- `npm run render` — render the Main composition

## Safety and integrity
Original media is never overwritten. Render outputs are written separately. The style library stores descriptive production recipes, not copied footage, music, branded assets, or copyrighted templates. External AI providers are not assumed to be configured; provider-backed analysis must be explicitly wired and must report when unavailable.

## Current implementation status
This repository was initialized as an empty repository. The first implementation establishes the domain model, interview/brief resolver, reusable style recipes, and Remotion composition scaffold. Real transcription, scene detection, AI-provider adapters, upload UI, and FFmpeg render orchestration remain separate implementation tasks and must not be represented as completed until implemented and tested.