---
name: video-editing-director
description: Use for ANY task that creates or changes a video, scene, template, transition, 3D shot, captions or audio mix in VIDEO_STUDIO. Enforces editor-level quality: storyboard first, playbook rules, visual QA by actually viewing frames, loudness check.
---

# Video editing director

1. Read `AGENTS.md`, `docs/EDITING_PLAYBOOK.md`, `docs/LESSONS.md`, and any `docs/references/*.md` the user referred to.
2. Brief: goal, one message, one CTA, format (default 1080x1920, 30 FPS), length, tone.
3. Write `docs/storyboards/<name>.md`: per scene time range, exact copy, hero visual, motion, transition, palette [glow, accent], resource IDs, audio/beat grid.
4. Pick resources via `src/assets/ai-resolver.ts` and `src/assets/registry.ts`; integrated resources only.
5. Build scenes with shared design tokens (colors, fonts, spacing, safe areas, durations in one file).
6. Render stills for every scene (start/middle/end) and a contact sheet; run `node scripts/qa-video.mjs <mp4> <seconds>`; LOOK at the images; fix and repeat.
7. Normalize audio to -14 LUFS / -1 dBTP and report the numbers.
8. Report: files, QA findings, fixes, remaining weaknesses. Append any new lesson to `docs/LESSONS.md`.
Never report completion based on CI or TypeScript alone.
