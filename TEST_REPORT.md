# Test report

Updated: 2026-12-06

## Baseline
- CI #413: SUCCESS at commit 40e7cbda44b4ec965eec4a7b232d16555c588380.
- Passed: npm install, TypeScript build, UI build, Vitest, media integration, editor render, font render, generated/copy/verified audio, audio showcases, 3D, transitions, QuoteShorts, RenderComp, 50 template renders, template-apply integration, Opus Motion render smoke.

## Timeline and transcription changes
- Timeline core commit: 75e8ece190e905825d584494dfec5a9e9f791364; UI/render smoke commit: 95102b4d4c5f3c3106b53c16dbe99352f4ac8e53; transcription commit: 0357dfb8090d6855cc46cfb5f558e3bf31f29cca.
- Added unit tests for timeline creation, split/source continuity, move/trim, duplicate/delete and invalid operations.
- Added validated server timeline input and timeline-aware Remotion video/audio clip rendering.
- CI #415 failed on an accidental literal newline in server TypeScript; corrected in the next commit.
- CI #416 failed TypeScript because EditorVideo did not destructure the optional timeline prop; corrected in the next commit.
- CI #417: TypeScript build and UI build PASS; Vitest 32/33 PASS, one timeline test expected the wrong source offset after a 30-frame move+trim. The test expectation is corrected; CI #418 is pending.
- npm install reported 11 dependency advisories: 1 moderate, 8 high, 2 critical. Full advisory details still need triage.

## Not yet tested end-to-end
- Multi-clip real media rendering with overlapping audio (dedicated CI smoke is pending a green run).
- Full timeline preview/UI editing parity and subtitle-lane behavior.
- Actual whisper.cpp transcription with a configured local model (unit parser tests exist; model execution is environment-dependent).
- Project save/reopen with timeline state and render recovery.
- Project Showcase website/repository-to-video workflow.
- OriginKit adapted components.

## Acceptance gate
Do not mark the product complete until the full upload → analyze → transcribe → plan → confirm → edit → preview → render → ffprobe → save → reopen flow passes on real fixture media, with all outputs validated and no original source overwrite.
