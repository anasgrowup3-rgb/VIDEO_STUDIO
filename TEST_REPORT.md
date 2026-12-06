# Test report

Updated: 2026-12-06

## CI history

- CI #413 on baseline `40e7cbda44b4ec965eec4a7b232d16555c588380`: SUCCESS.
- CI #418: SUCCESS, 32/32 steps. Includes real two-video-plus-audio timeline render and ffprobe validation.
- CI #422: SUCCESS, 34/34 steps. Includes TypeScript/UI/unit tests, resource audit and initial Project Showcase render.
- CI #423: SUCCESS, 34/34 steps at `2f9f70610aef386528985be279bb506a81d68720`.
- CI #434: SUCCESS at `922a1de197e285c23605efa64d4ad2411921a651` (Actions run `47670619237`). Includes the FrameJam/Onda verification gate and all existing timeline/audio/template/Opus smoke checks.
- CI #435: SUCCESS at `0c47f433d72d2a3863c0f814a3805d60691a53aa` (Actions run `47672015279`). GitHub reports the workflow run as completed/success. The `verify` job completed successfully; all listed steps completed, including:
  - TypeScript build and UI build
  - Unit tests and runtime resource audit
  - Media integration test
  - Editor, resource-pack, timeline and Project Showcase render smoke tests
  - Font, audio, CC0 audio/music, Kenney jingles, 3D, transitions, quote, RenderComp, templates, template application and Opus Motion smoke tests

## Verified render evidence

- FrameJam/Onda resource smoke: six FrameJam styles and two Onda effects each rendered an H.264 MP4 at 480×270 for 2.00 seconds. Output sizes: noir 140,098 B; neon 263,877 B; acid 224,562 B; ink 152,781 B; case-file 185,007 B; parchment 171,390 B; blur-reveal 160,156 B; camera-shake 179,120 B. ffprobe confirmed video stream, dimensions and duration.
- The FrameJam/Onda smoke uses FFmpeg-generated `testsrc2` footage. It validates the Remotion application/export path, not visual quality on a real camera clip.
- Project Showcase smoke output: H.264 MP4, 540×960, 15.02 seconds, 849,290 bytes; PNG screenshot and WAV audio included; ffprobe validation passed.
- Timeline smoke: two generated video fixtures plus independent audio track rendered through the timeline composition; ffprobe validation passed.
- CI #435 also passed the editor smoke and resource-pack smoke commands. This does not prove the complete browser upload/save/reopen workflow.

## Corrected intermediate failures

- #415: server syntax error from accidental literal newline; corrected.
- #416: EditorVideo did not destructure optional timeline prop; corrected.
- #417: one timeline test expected the wrong source offset; corrected.
- #419: wrong Node HTTPS lookup type import; corrected.
- #420: resource audit imported font CSS into Node; changed audit to inspect source catalogs without importing CSS.
- #421: audit script status-count index typing; corrected.
- #423, #434 and #435 are successful subsequent CI runs.

## Remaining verification gaps

- Real camera-footage render through the editor and its full multi-track workflow.
- Full browser/API workflow from upload through analyze/transcribe, user edits, render, save and reopen.
- Actual whisper.cpp model execution with a user-supplied model; parser/unit tests only.
- Live third-party website research in CI; website parsing and SSRF guard logic have unit tests, not a live external integration test.
- Project Showcase upload API end-to-end; render smoke uses local fixture screenshot/audio files.
- Per-resource six-stage verification for the remaining pre-existing local resources and the Opus catalog; only the six FrameJam styles and two Onda effects have the dedicated new MP4 verification gate.
- LUT/color grading files and rendered visual-difference test.
- Poly Haven HDRI/model import and Remotion scene render.
- Additional Onda transition integration.
- Hook-specific opening/retention/ending recipe coverage and direct in-editor hook selection.

## Acceptance gate

Do not mark the product complete until the full upload → analyze → transcribe → plan → confirm → edit → preview → render → ffprobe → save → reopen flow passes on real footage, with outputs validated and original source media unchanged.
