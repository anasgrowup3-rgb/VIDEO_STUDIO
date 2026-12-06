# Test report

Updated: 2026-12-06

## CI history
- CI #413 on baseline `40e7cbda44b4ec965eec4a7b232d16555c588380`: SUCCESS.
- CI #418: SUCCESS, 32/32 steps. Includes real two-video-plus-audio timeline render and ffprobe validation.
- CI #422: SUCCESS, 34/34 steps. Includes TypeScript/UI/unit tests, resource audit and initial Project Showcase render.
- CI #423: SUCCESS, 34/34 steps at `2f9f70610aef386528985be279bb506a81d68720`.
  - TypeScript build: PASS
  - UI build: PASS
  - Unit tests: PASS
  - Runtime resource audit: PASS; 307 local + 895 Opus entries, no duplicate IDs or required metadata gaps
  - Media integration: PASS
  - Timeline render smoke: PASS
  - Project Showcase render smoke: PASS
  - Fonts/audio/3D/transitions: PASS
  - 50 template renders and template-apply integration: PASS
  - Opus Motion smoke: PASS
- Project Showcase smoke output: H.264 MP4, 540×960, 15.02 seconds, 849,290 bytes; actual PNG screenshot and WAV audio included; ffprobe validation passed.
- Timeline smoke: two generated video fixtures plus independent audio track rendered through the timeline composition; ffprobe validation passed.

## Corrected intermediate failures
- #415: server syntax error from accidental literal newline; corrected.
- #416: EditorVideo did not destructure optional timeline prop; corrected.
- #417: one timeline test expected the wrong source offset; corrected.
- #419: wrong Node HTTPS lookup type import; corrected.
- #420: runtime resource audit imported font CSS into Node; changed audit to inspect source catalogs without importing CSS.
- #421: audit script status-count index typing; corrected.
- These were intermediate failures; #423 is the latest green CI run.

## Not yet verified
- Actual whisper.cpp model execution with a user-supplied model; parser/unit tests only.
- Full browser/API workflow from upload through research/transcription, user edits, render, save and reopen.
- Live third-party website research in CI; website parsing and SSRF guard logic have unit tests, not a live external integration test.
- Project Showcase upload API end-to-end; the render smoke uses local fixture screenshot/audio files and tests the Remotion render path.
- Per-resource six-stage verification for all 307 local and 895 Opus entries.
- OriginKit component import and Poly Haven model/HDRI render.

## Acceptance gate
Do not mark the product complete until the full upload → analyze → transcribe → plan → confirm → edit → preview → render → ffprobe → save → reopen flow passes on real fixture media, with outputs validated and original source media unchanged.
