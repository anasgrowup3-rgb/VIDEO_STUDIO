# APP M cinematic quality v2 — implementation report

Date: 2026-12-24
Branch: `feat/video-studio-cinematic-quality-v2`
Base: `feat/vliyanie-appm-director-story-v1`
Composition: `AppMWorldPromo22` (existing Remotion registration preserved)

## Source MP4 audit
Input: `appm_22s.mp4`
- H.264, 1080x1920, 30/1 fps, 21.700 s, 651 frames.
- AAC, 48 kHz, mono.
- Integrated loudness: -30.1 LUFS.
- True peak: -20.2 dBFS.
- blackdetect (pix_th 0.02): no black intervals.
- freezedetect (n=-50 dB, d=1 s): no freeze intervals.
- QA gates: resolution, frame rate, codec, audio track and black/freeze checks pass; 22-second duration and -14 LUFS loudness fail.
- Visual review: repeated near-static hero framing; repeated title/card composition; UI cards overlap/compete with the robot; weak camera-led continuity; lower caption strip reads as a static overlay.

## Implemented on the existing project branch
- Replaced the generic orb in the existing 3D world with a rounded-geometry robot built from Three.js meshes: oversized head, recessed glossy screen, emissive eyes, M ear badge, body, capsule arms and legs, and a compact contact ellipse.
- Added frame-derived blink, breathing, anticipatory squash, hop/landing pulses, head follow-through, wave/gesture and a second robot for the hand-off beat.
- Removed the GSAP timeline mutation from frame evaluation; camera ease and hero pose are functions of the current frame.
- Added subtle camera orbit/push and dynamic FOV while preserving the existing Catmull-Rom world path.
- Improved word-caption entry and reduced the active caption window to three words.
- Added deterministic procedural audio generation: a 22-second 112 BPM music bed plus five original SFX (hit, impact, portal, click, rise), all stereo PCM at 48 kHz.
- Added frame-indexed music/SFX cues and a final loudness normalization pass in the render command.
- Added `scripts/qa-video.mjs` to report ffprobe metadata, loudness/true peak, black/freeze intervals, a contact sheet and per-second stills.
- Added a storyboard and permanent lessons for these defects.

## Local verification completed
- Audio generator was executed in the working container.
- Generated music: 22.000 s, stereo, 48 kHz.
- Generated SFX: 0.200–1.550 s, stereo, 48 kHz.
- A local mix using the same gains and cue offsets measured -18.4 LUFS before normalization and -13.8 LUFS / -1.0 dBTP after normalization. This is an audio-chain test, not a measurement of a rendered MP4.
- The QA procedure was run against the supplied source MP4; it correctly failed the 22-second duration and loudness gates while passing codec, resolution, frame-rate, audio-track and black/freeze checks.

## Not yet verified
- The Remotion project build and TypeScript compilation were not run.
- `AppMWorldPromo22` was not rendered in this environment; there is no local VIDEO_STUDIO checkout or installed React/Remotion/Three.js dependencies here.
- No improved MP4 or visual contact sheet from the modified composition has been produced.
- WebGL/Three.js post-processing, character proportions in-camera, frame pacing and final MP4 A/V sync still require a real Remotion render and visual inspection.

## Render and QA commands
- `npm run render:appm-world-promo` — generate audio, render 22 seconds at 1080x1920/30 fps, normalize AAC to -14 LUFS/-1 dBTP, and run QA.
- `npm run qa:appm-world-promo` — rerun the report against `out/appm-world-promo-v2.mp4`.

Do not merge or call this production-ready until the Remotion render has been inspected frame-by-frame and the automated QA report passes.
