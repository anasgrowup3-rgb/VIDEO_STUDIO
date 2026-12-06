# VIDEO_STUDIO implementation backlog

## P0 — security and reproducibility
- [ ] Obtain the full npm audit advisory report; CI npm install previously reported 11 advisories (1 moderate, 8 high, 2 critical). Triage direct/transitive paths and apply targeted, non-breaking upgrades.
- [ ] Generate and commit a reviewed package-lock.json, then change CI from npm install to npm ci.
- [ ] Add non-local deployment authentication, upload content sniffing, rate limits, disk quotas and cleanup policies.
- [ ] Review SSRF protection with adversarial tests (DNS rebinding, IPv4-mapped IPv6, redirects and non-standard ports) before exposing public project research beyond local use.

## P0 — timeline acceptance
- [x] Versioned video/audio timeline model and basic split/move/trim/duplicate/delete operations.
- [x] Save/restore timeline state in local JSON projects.
- [x] Render two real sequential video clips with an independent audio track; CI #418 ffprobe smoke passed.
- [ ] Add undo/redo, zoom, playhead scrubbing, keyboard shortcuts and precise clip selection.
- [ ] Add a dedicated editable subtitle lane whose clips drive both preview and export.
- [ ] Add per-clip volume/speed/fades and transitions between source clips.
- [ ] Verify preview/export parity for trims, speed, audio offsets and different source frame rates.

## P1 — real AI media workflow
- [x] Optional local whisper.cpp adapter, availability check and timestamped segment parser.
- [ ] Run actual transcription with a user-provided whisper-cli/model; add cancellable jobs and model error recovery.
- [ ] Add transcript editor, SRT/VTT import/export, subtitle styles and language controls.
- [ ] Generate scene thumbnails/contact sheets; rank highlights using transcript and scene boundaries.
- [ ] Add an optional user-configured LLM provider interface (OpenAI-compatible endpoint/local model), server-side secrets, provider health and deterministic fallback disclosure.
- [ ] Generate coherent multi-shot story sequences with editable beats; never label rules-based output as AI.

## P1 — Project Showcase
- [x] Separate Project Showcase mode for GitHub repositories and public HTTPS websites.
- [x] Public metadata/README/page-heading research with private-network blocking and bounded HTML reads.
- [x] Editable four-beat storyboard, user screenshot upload, uploaded music selection and dedicated Remotion render API.
- [x] CI #423 screenshot + audio MP4 render and ffprobe validation.
- [ ] Add live website/GitHub research integration tests with safe fixtures.
- [ ] Add automatic website screenshot capture with strict SSRF controls.
- [ ] Add optional LLM script refinement, voiceover and claim-review UX; paid providers remain disabled unless user supplies credentials and authorizes use.
- [ ] Add share-copy/thumbnail generation and provenance in saved showcase projects.

## P1 — resource library
- [x] Add runtime resource audit: 307 local resources, 895 Opus Motion records, no duplicate IDs or required metadata gaps.
- [ ] Normalize every resource to DISCOVERED, DOWNLOADED, LICENSE_VERIFIED, INTEGRATED, RENDER_TESTED, VERIFIED with per-item evidence.
- [ ] Do not infer RENDER_TESTED/VERIFIED from catalog presence or broad smoke tests; record exact CI/test evidence per asset.
- [ ] Reconcile individual licenses and compatibility for the 307 local entries and pinned upstream catalogs.
- [ ] Import only selected compatible OriginKit/Poly Haven resources after individual terms and Remotion render behavior are verified.

## P2 — professional production
- [ ] Persistent render queue/job records and recovery after process restart.
- [ ] Audio normalization, ducking, fades, voiceover and music sidechain controls.
- [ ] Color controls/LUT pipeline and export presets for TikTok, Reels, Shorts and YouTube.
- [ ] Mobile layout, accessibility, keyboard shortcuts and large-file performance.
- [ ] Full E2E: upload → analyze → transcribe → plan → confirm → edit → preview → render → ffprobe → save → reopen.

## Evaluated integrations
- BRAG workflow adapted to the separate Project Showcase mode; HyperFrames is not added as a second renderer.
- OriginKit source is not imported: API key and per-component redistribution terms require review.
- FrameJam remains an optional local human-review tool, not a renderer.
- Poly Haven CC0 asset browser is not yet implemented; visible attribution and API User-Agent requirements remain.
- Awesome Remotion is a discovery index only; each listed project's own license must be checked.
