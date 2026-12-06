# Test report

Updated: 2026-12-06

## CI history

- CI #435: SUCCESS at `0c47f433d72d2a3863c0f814a3805d60691a53aa`.
- CI #438: SUCCESS at `032946d53dfcf45b98c04dfa91a085a9cdf87cfa`.
- CI #475: FAILURE at `09dcde5e31b8bef2a6777c56ad478af71bf9df0c`. TypeScript build and UI build passed. `npm test` had 43 passing tests and one failing assertion: the unique registry-ID assertion still expected 315 while the registry contained 318. The remaining render/audit steps were skipped by normal fail-fast workflow behavior. This is a stale expected count, not a runtime rendering failure.

## Existing verified evidence

- FrameJam/Onda smoke: six FrameJam styles and two Onda effects rendered H.264 MP4s at 480×270 for 2.00 seconds; ffprobe confirmed streams, dimensions and duration.
- The FrameJam/Onda smoke uses FFmpeg-generated `testsrc2` footage; it proves the rendering path but not real-world footage quality.
- Project Showcase smoke: H.264 MP4, 540×960, 15.02 seconds, 849,290 bytes; ffprobe validation passed.
- Timeline smoke: two generated video fixtures plus independent audio track rendered through the timeline composition; ffprobe validation passed.
- CI #435 passed the editor smoke and resource-pack smoke commands.

## New verification gates

- `npm run render:lut-smoke`: each bundled LUT is applied by FFmpeg to an MP4; first-frame hash is compared against a matched ungraded encode (not the lossy original), and ffprobe validates dimensions, duration and output size. NOT YET RUN SUCCESSFULLY in CI #475.
- `npm run render:real-footage-smoke`: downloads a properly licensed live-action sample from Wikimedia Commons, transcodes it to a temporary source clip, constructs a two-video-clip timeline plus an independent ambience audio track, and renders through the existing EditorVideo composition with title, caption, Travel Vlog style, dissolve, Onda Camera Shake and Warm Film LUT. It validates video/audio streams, resolution, duration, file size and full decode with FFmpeg. The source and outputs are removed after the test. NOT YET RUN SUCCESSFULLY in CI #475.
- `tests/hooks.test.ts`: unit tests for unique IDs, required recipe content and coverage of question, curiosity, contrast, visual, action, story and ending categories passed in CI #475.
- `tests/lut.test.ts`: stable preset IDs and rejection of unknown path-like identifiers passed in CI #475.
- `npm run assets:audit`: includes the LUT category and continues to reject duplicate/missing metadata; skipped in CI #475 after the unit-test failure.

## Sample footage attribution

“Grass and sunshine” by HendrixHammer, Wikimedia Commons, CC BY-SA 4.0:
https://commons.wikimedia.org/wiki/File:Grass_and_sunshine.webm

## Remaining verification boundaries

- Full browser-driven upload → edit → save → reopen workflow is not automated by the current test suite; existing project storage create/list/restore/update tests pass, but they do not exercise the browser UI or uploaded media lifecycle. No new browser framework is introduced solely for this gap.
- The CI real-footage render is a representative integration acceptance test, not a substitute for testing every camera, codec, frame rate or user media file.
- whisper.cpp execution still requires a locally supplied model and executable.
- Poly Haven HDRI/glTF integration remains intentionally unimplemented.
- Per-resource six-stage verification for all 318 local resources and the 895-entry Opus catalog is not claimed; resource counts and render verification are distinct.

## Release gate

Only declare the new LUT and real-footage checks VERIFIED after the CI run containing these scripts succeeds. No test is disabled or relaxed to achieve a green build.
