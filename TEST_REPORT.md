# Test report

Updated: 2026-12-06

## Baseline
- CI #413: SUCCESS at commit 40e7cbda44b4ec965eec4a7b232d16555c588380.
- Passed: npm install, TypeScript build, UI build, Vitest, media integration, editor render, font render, generated/copy/verified audio, audio showcases, 3D, transitions, QuoteShorts, RenderComp, 50 template renders, template-apply integration, Opus Motion render smoke.

## New timeline change
- Commit: 75e8ece190e905825d584494dfec5a9e9f791364.
- Added unit tests for timeline creation, split/source continuity, move/trim, duplicate/delete and invalid operations.
- Added validated server timeline input and timeline-aware Remotion video/audio clip rendering.
- CI #414: https://github.com/anasgrowup3-rgb/VIDEO_STUDIO/actions/runs/47659974087
- Status at report creation: queued/in progress; no pass/fail conclusion yet.

## Not yet tested end-to-end
- Multi-clip real media rendering with overlapping audio.
- Timeline preview/UI editing parity.
- Subtitle-track rendering and real speech transcription.
- Project save/reopen with timeline state and render recovery.
- Project Showcase website/repository-to-video workflow.
- OriginKit adapted components.

## Acceptance gate
Do not mark the product complete until the full upload → analyze → transcribe → plan → confirm → edit → preview → render → ffprobe → save → reopen flow passes on real fixture media, with all outputs validated and no original source overwrite.
