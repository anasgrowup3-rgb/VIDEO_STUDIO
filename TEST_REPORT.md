# Test report

Updated: 2026-12-06

## CI history

- CI #435: SUCCESS at 0c47f433d72d2a3863c0f814a3805d60691a53aa.
- CI #438: SUCCESS at 032946d53dfcf45b98c04dfa91a085a9cdf87cfa.
- CI #475: FAILURE at 09dcde5e31b8bef2a6777c56ad478af71bf9df0c. TypeScript/UI builds passed; the unique registry-ID test still expected 315 while the registry contained 318. The fail-fast workflow skipped subsequent rendering steps.
- CI #476: SUCCESS at aa375fcd1afc41f7ae5ccbc5aefb80b8294dc683. All 34 workflow steps passed: build, UI build, Vitest, asset audit, LUT smoke, real-footage smoke, media integration and the complete render/audio/resource suite.
- CI #477: SUCCESS at 78eb0d8efaacadea5745b0f6b1c9ec7ad9c3d3c3. All 34 workflow steps passed again, including the stricter exact-12 hook assertion and three-preset AAC-preservation LUT test. No failed or skipped test steps.

## Verified render evidence from CI #476

- LUTs: Cinematic Neutral, Warm Film and Teal & Orange each rendered a 480×270, 2.00-second MP4. The first-frame hash differed from a matched ungraded encode for every preset; ffprobe validated the MP4 metadata. The real-footage Warm Film render also retained its separate audio stream; CI #477 independently verified AAC preservation for all three LUT presets.
- Real footage: Wikimedia Commons “Grass and sunshine” by HendrixHammer (CC BY-SA 4.0) rendered to H.264 MP4, 480×270, 6.00 seconds, 1,277,444 bytes. ffprobe confirmed video and audio streams; full decode passed. Test composition used two overlapping video clips, independent ambience audio track, Travel Vlog style, dissolve, Onda Camera Shake, title/caption and Warm Film LUT.
- FrameJam/Onda: six FrameJam styles and two Onda effects rendered as MP4s and passed ffprobe.
- Timeline: the multi-track timeline smoke passed with two video fixtures and an independent audio track.
- Transitions: all 20 Remotion transition midpoint frames rendered at half resolution; ffprobe validated the 24.67-second gallery MP4.
- Templates/effects: 50 upstream templates, 7 local templates and 15 effect/3D compositions rendered as stills. The social-reel template was then rendered to a real 5.00-second 1920×1080 MP4 through EditorVideo.
- Opus Motion: confetti-burst alpha WebM render passed; 1,839,471 bytes, 2.00 seconds.
- Audio libraries: 103 SFX, 2 music files and 85 Kenney jingles passed ffprobe verification. Audio, CC0 audio, music and jingles render smoke tests passed.

## Hook integration

- tests/hooks.test.ts passed in CI #477: exactly 12 stable unique IDs, required opening/visual/retention/ending fields, category coverage and stable-ID lookup.
- The Direction panel's hook handler updates title, subtitle/visual direction, retention caption and ending caption cue. Selected hook ID is persisted with project data and restored on load.
- CI #477 tightens the recipe count assertion to exactly 12.
- Browser-driven upload → edit → save → reopen remains unautomated because the repository has no Playwright, Puppeteer E2E or Cypress test setup. Existing project storage create/list/restore/update tests do not exercise the complete browser UI/media-upload lifecycle.

## Remaining verification boundaries

- The dedicated LUT smoke test in CI #477 includes AAC source audio and verifies that all three LUT exports preserve an audio stream.
- The real-footage test is a representative acceptance test, not a substitute for testing every camera, codec, frame rate or user media file.
- whisper.cpp execution still requires a locally supplied model and executable.
- Poly Haven HDRI/glTF integration remains intentionally unimplemented; the existing ThreeDScene has no glTF/environment-map loader.
- The 318 local resource count is a registry/catalog count, not a claim that every resource has been individually rendered. The 895-entry Opus Motion upstream catalog is reported separately.

## Browser workflow

No browser E2E framework is installed in this repository. The application exposes upload, project save/restore and edit flows, but CI currently validates those project persistence operations at the API/storage level, not by driving a real browser through upload → edit → save → reopen. A new browser framework was not introduced for this single gap.

## Release gate

Do not claim browser E2E verification or per-resource verification beyond the render evidence listed above. No tests are disabled or weakened.
