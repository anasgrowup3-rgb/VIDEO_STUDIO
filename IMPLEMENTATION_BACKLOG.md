# VIDEO_STUDIO implementation backlog

## P0 — finish current timeline foundation
- [ ] Wait for CI #418; fix any compile, unit or render failures before expanding.
- [ ] Verify the new CI render smoke for two sequential video clips plus a real audio track; fix any Remotion or ffprobe failures.
- [x] Surface timeline data in project save/restore payloads and basic UI clip operations (split, move, trim, duplicate, delete).
- [ ] Add undo/redo, zoom/playhead, clip selection polish and timeline keyboard shortcuts.
- [ ] Ensure preview and export consume the exact same serialized timeline; add preview regression tests.
- [ ] Add subtitle track model and render timed captions from timeline data.

## P1 — real AI media workflow
- [x] Integrate optional local whisper.cpp adapter with explicit executable/model configuration, availability probe and JSON segment timestamp parsing.
- [ ] Add cancellable transcription jobs, SRT/VTT import/export and actual local-model transcription test with a user-provided model.
- [ ] Add transcript editing and subtitle style/language controls.
- [ ] Build scene thumbnail extraction and contact sheets; select useful shots based on transcript and scene boundaries.
- [ ] Add optional LLM provider interface (OpenAI-compatible endpoint/local model), secret-safe server configuration, provider health and deterministic fallback disclosure.
- [ ] Generate a coherent multi-shot sequence with editable story beats; never label deterministic rules as AI.

## P1 — Project Showcase
- [ ] Add a separate mode and project intake schema for URL, local repo path or GitHub repository.
- [ ] Research only user-authorized public sources; summarize project value, audience, features and proof points.
- [ ] Generate storyboard/script, capture screenshots or supplied media, select rights-cleared audio and render an independent showcase composition.
- [ ] Include share copy and provenance. Do not invoke paid services or copy assets with unknown terms.

## P1 — resource library
- [ ] Normalize every resource to DISCOVERED, DOWNLOADED, LICENSE_VERIFIED, INTEGRATED, RENDER_TESTED, VERIFIED, with source, license, compatibility, file/hash and test evidence.
- [ ] Reconcile README's catalog totals against actual registry and upstream manifests.
- [ ] Add license and render checks for any newly imported asset; keep reference-only entries non-applicable.

## P0 — security and reproducibility
- [ ] Obtain the full npm audit advisory report; CI npm install reported 11 vulnerabilities (1 moderate, 8 high, 2 critical). Triage direct/transitive paths and apply non-breaking targeted upgrades.
- [ ] Generate and commit a reviewed package-lock.json, then change CI from npm install to npm ci.
- [ ] Add upload content sniffing, non-local deployment authentication, request limits and SSRF protections before exposing any project research endpoint.

## P2 — professional production
- [ ] Persistent render queue/job records and recovery after process restart.
- [ ] Retry/cancel, disk quotas, cleanup policies, upload MIME/content sniffing, rate limits and authentication for non-local deployments.
- [ ] Audio normalization, ducking, fades, speed controls, color controls and export presets.
- [ ] Showcase and editing workflow usability, mobile layout, accessibility and keyboard shortcuts.
- [ ] Full E2E: upload → analyze → transcribe → plan → confirm → edit → preview → render → ffprobe → save → reopen.

## Evaluated integrations
- [ ] BRAG skill: adapt as a separate Project Showcase workflow after validating skill contents and all bundled media licenses.
- [ ] OriginKit: import only components whose individual license and redistribution terms are explicit; video-render compatibility must be proven with Remotion.
- [ ] FrameJam: optional local review/MCP integration; do not expose unauthenticated service beyond loopback.
- [ ] Poly Haven: implement opt-in CC0 asset browser with required API User-Agent and visible Powered by Poly Haven credit.
- [ ] Whisper.cpp: optional local transcription engine; document model download/size and experimental word timing quality.
- [ ] HyperFrames: evaluate as optional alternative rendering adapter, not an unplanned replacement of Remotion.
