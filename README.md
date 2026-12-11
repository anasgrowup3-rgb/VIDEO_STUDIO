# VIDEO_STUDIO

Video editing and Project Showcase workspace built on TypeScript, React, Remotion and FFmpeg.

## Integrated resource library

The runtime audit reports 318 unique local registry resources across templates, transitions, text effects, fonts, audio, spatial assets, FrameJam, Onda and three original CC0 LUTs. Hook recipes are editorial guides and are counted separately. These legacy labels are not the six-stage verification vocabulary. The searchable registry is in `src/assets/registry.ts`; deterministic resource matching is implemented in `src/assets/ai-resolver.ts`, concrete component/asset resolution is in `src/assets/apply-resource.ts`, and selected resource IDs plus a recommended template are included in each generated edit plan.

| Resource group | Integrated assets |
|---|---|
| Remotion templates | 65 local executable templates, including 50 MIT-licensed RenderComp compositions, QuoteShorts, local MIT compositions and Curvable backgrounds. |
| Fonts | Inter 400/600/700, Roboto Mono 400/700, and four variable families (Inter, Montserrat, Space Grotesk, Roboto) via Fontsource: 9 bundled font entries across 5 families, including real WOFF2 files installed from npm packages. Each font package declares OFL-1.1 or Apache 2.0; exact notices are in `licenses/`. |
| Transitions | 20 executable Remotion TransitionSeries presentations: fade, slide, wipe, flip, clock wipe, iris, cube, dissolve, zoom-in-out, cross zoom, linear blur, blur slide, film burn, ripple, swap, push cut, dreamy zoom, book flip, crosswarp, zoom blur. Each has its own Remotion Studio composition and a dedicated still-render smoke check. |
| Typography / 2D motion | 14 text effects including Kinetic title, word reveal, caption pop, glitch text, kinetic word stack, glass lower-third card and seven Curvable text animations. |
| 3D motion | CSS 3D parallax card and a real React Three Fiber / Three.js scene. |
| Sound effects | 103 selected CC0 OGG sound effects, copied from a pinned source submodule only after checking its per-file manifest and CC0 declaration. |
| Music | 2 CC0 OGG background loops plus 85 short CC0 Kenney musical cues/jingles, copied from pinned sources and SHA-256 indexed. The 85 cues are short stingers, not full-length background tracks. |
| Original audio | 5 project-generated WAV cues: click, pop, impact, whoosh, ambient pulse. |
| Style recipes | Existing visual style recipes, plus 12 original hook/story recipes for opening hooks, curiosity, contrast, visual action, retention and endings. Hook recipes are editorial guidance, not executable media. |
| LUTs | 3 original 9×9×9 CC0 .cube presets (Cinematic Neutral, Warm Film, Teal & Orange), applied by FFmpeg during final MP4 export. |
| Onda | 2 verified Remotion effects: BlurReveal and CameraShake. |
| Poly Haven | CC0 source catalog remains reference-only; no HDRI/glTF files are presented as integrated. |

The deterministic resource resolver returns usable resources only; reference-only entries are never offered as already integrated. It now recommends a concrete font, transition, text effect, licensed CC0 music loop (when requested), and template for each brief. The chosen template composition is rendered as a muted opening segment and included in the final EditorVideo export; a dedicated integration smoke test verifies this end-to-end path. The external Remotion resource catalog, Poly Haven models/HDRIs, broader Kenney audio pack, additional Onda components/transitions, and Remotion Bits remain reference-only until individual assets are imported and checked.

## Extended motion catalog

In addition to the 318-entry local resource registry, VIDEO_STUDIO installs the MIT-licensed Opus Motion Library as a Git dependency pinned to commit `7bde15aa904671fb0a1a06c2d88e7012dbab2069`. Counts are read from that exact package's machine-readable files at runtime:

- 617 parameterised motions
- 148 visual styles
- 97 transitions
- 33 ready-made recipes

That is 895 entries in the pinned Opus catalog and 1,213 entries across the local and Opus catalogs before conceptual deduplication (some categories overlap conceptually). Search uses the upstream relevance suggester; the editor can inspect a motion's props and overlay capability, render it to MP4/WebM-alpha, and composite the rendered result into the final edit. The upstream package file allowlist omits `specs/demo.json` even though its Remotion root imports it. VIDEO_STUDIO restores the pinned MIT-licensed demo fixture in a local `postinstall` compatibility patch and installs the package’s declared Remotion peer dependencies. The Opus render smoke command is included in CI; only the tested representative motion should be described as render-verified.

## Pinned external sources

- [Onda Remotion components](https://github.com/degueba/onda) — 70 components + 18 transitions, MIT; reference-only pending import and per-component render tests.
- [Remotion Bits](https://github.com/av/remotion-bits) — MIT component/utility library with charts, text, particles, transitions and 3D scenes; reference-only pending import and render tests.
- [RenderComp free Remotion templates](https://github.com/RenderComp/free-remotion-templates) — 50 MIT compositions, pinned in `vendor/rendercomp`.
- [Remotion Three template](https://github.com/remotion-dev/template-three) — MIT technique adapted for the Three.js scene; license retained.
- [Barty-Bart CC0 sound effects library](https://github.com/Barty-Bart/motion-graphics) — selected OGG assets and source inventory pinned in `vendor/motion-graphics`.
- [Two Simple Game Music Loops](https://opengameart.org/content/two-simple-game-music-loops) — CC0 menu and battle loops, pinned source in `vendor/super-bash-folds`.
- [Kenney Music Jingles](https://kenney.nl/assets/music-jingles) — 85 short CC0 musical cues, pinned source in `vendor/kenney-music-jingles`.

## Remotion compositions

- `Main`, `EditorVideo`, `FontShowcase`
- `KineticTitle`, `WordReveal`, `CaptionPop`, `TransitionDemo`
- `ParallaxCard`, `ThreeDScene`, `LowerThird`
- `AudioSfxShowcase`, `CC0AudioShowcase`, `CC0MusicShowcase`
- `QuoteShorts` (vertical 1080×1920)
- 50 upstream RenderComp compositions, 4 local MIT templates, 3 Curvable backgrounds, 7 local text components, 7 Curvable text animations and 20 individual transition preview compositions, grouped in Remotion Studio.

## Setup

Requirements:
- Node.js 22+
- FFmpeg and ffprobe on PATH for media analysis and final exports
- Git with submodule support

```bash
git clone --recurse-submodules https://github.com/anasgrowup3-rgb/VIDEO_STUDIO.git
cd VIDEO_STUDIO
npm install
npm run assets:generate-audio
npm run assets:copy-cc0-audio
npm run assets:copy-cc0-music
npm run assets:copy-kenney-jingles
npm run app
```

If the repository was cloned without submodules, run `git submodule update --init --recursive`.

## Project Showcase mode

Project Showcase is a separate workflow for public websites and GitHub repositories. It researches public page metadata/headings or GitHub repository metadata/README content, creates an editable four-beat promotional script, accepts up to four user-provided screenshots and an uploaded music track, and renders a dedicated Remotion composition to MP4. The research draft is explicitly metadata/rules-based (not an LLM); all extracted claims must be reviewed before publication. Website research is HTTPS-only, resolves DNS and blocks private/local network targets, pins the resolved address for the request, limits redirects and caps HTML reads. A project-local Codex skill is available at `.agents/skills/video-studio-project-showcase/SKILL.md`.

## Multi-track timeline and local transcription

The editor imports multiple video and audio files into a versioned timeline. Video clips are arranged sequentially on V1; audio clips can be positioned independently on A1. Select a clip to split, move, duplicate, delete, or trim its head/tail. The same timeline object is used by the Remotion preview and the render API. `npm run render:timeline-smoke` generates two real video fixtures plus an audio fixture, renders them together, and validates the MP4 with ffprobe. This smoke passed in CI #418.

Optional local speech transcription uses [whisper.cpp](https://github.com/ggml-org/whisper.cpp) (MIT). Install `whisper-cli` and download a model yourself, then set `WHISPER_CPP_PATH` (optional; defaults to `whisper-cli`) and `WHISPER_MODEL_PATH` (required) in the server environment. No transcription API key or paid cloud service is used. If no model is configured, the UI clearly reports that transcription is unavailable. Word-level timings are not claimed; the current adapter imports timestamped segment-level captions.

## Run the editor UI

- `npm run app` — starts the API on `http://localhost:3001` and the editor UI on `http://localhost:5173`.
- `npm run api:dev` — API only.
- `npm run ui:dev` — Vite UI only.

## Commands

- `npm run build` — strict TypeScript check, including the imported template source.
- `npm test` — unit tests for interview validation, edit planning, resource licensing and AI search.
- `npm run assets:generate-audio` — generate five original WAV cues.
- `npm run assets:copy-cc0-audio` — copy selected CC0 OGG SFX after license-manifest checks.
- `npm run assets:copy-cc0-music` — copy CC0 loops after SHA-256 verification.
- `npm run assets:copy-kenney-jingles` — copy 85 CC0 music cues from the pinned Kenney pack.
- `npm run assets:verify-audio` — ffprobe all copied audio files and check their SHA-256 manifests.
- `npm run assets:audit` — report actual runtime resource counts, legacy integration statuses, required metadata gaps and duplicate IDs (including LUT category).\n- `npm run render:lut-smoke` — apply every bundled 3D LUT to MP4 and verify pixel changes against a matched ungraded encode.\n- `npm run render:real-footage-smoke` — render CC BY-SA real-world footage through the multi-track editor with title, caption, style, transition, Onda effect, separate ambience track and LUT; validate streams and decode with ffprobe/FFmpeg.
- `npm run render:smoke`, `render:editor-smoke`, `render:timeline-smoke`, `render:showcase-smoke`, `render:audio-smoke`, `render:cc0-audio-smoke`, `render:music-smoke`, `render:kenney-jingles-smoke`, `render:3d-smoke`, `render:transitions-smoke`, `render:quote-smoke`, `render:rendercomp-smoke` — real render checks.
- `npm run render:templates-smoke` — bundle once and render a still from each of the 50 upstream compositions.
- `npm run render:template-apply-smoke` — render the `social-reel` composition, apply it as a real opening segment inside `EditorVideo`, and validate the resulting MP4.
- `npm run render` — render the Main composition to `out/video.mp4`.

## CI

GitHub Actions checks install, TypeScript, UI build, unit tests, runtime resource inventory, actual Remotion renders, source submodules, audio, 3D, transitions, 50 upstream templates, template application, multi-track timeline and Project Showcase screenshot/audio export. CI #423 passed 34/34 steps. A green CI run is the verification gate; TypeScript alone is not proof of render compatibility.

## Licensing

- Inter, Montserrat, Space Grotesk and Roboto variable families: SIL Open Font License 1.1; see `licenses/INTER-OFL.txt`, `licenses/MONTSERRAT-OFL.txt`, `licenses/SPACE-GROTESK-OFL.txt`, and `licenses/ROBOTO-OFL.txt`. Roboto Mono face package license and notices: `licenses/ROBOTO-MONO-OFL.txt`.
- RenderComp template pack: MIT; see `licenses/RENDERCOMP_50_TEMPLATES_MIT.txt`.
- QuoteShorts: MIT; see `licenses/REMOTION_QUOTE_SHORTS_MIT.txt`.
- Three.js starter adaptation: MIT; see `licenses/REMOTION_TEMPLATE_THREE_MIT.txt`.
- Selected CC0 sound effects: per-file CC0 1.0 inventory in `licenses/CC0_SFX_SOURCES.md`.
- CC0 music loops: source and terms in `licenses/CC0_MUSIC_SOURCES.md`.
- Kenney's 85 CC0 music jingles: full license in `licenses/KENNEY_MUSIC_JINGLES_CC0_FULL.txt`.
- Remotion packages: comply with Remotion's current Free License eligibility or Company License terms. See https://www.remotion.dev/license.
- Original generated audio: project-generated cues, not third-party recordings.

## Current limitations

The runtime audit reports 65 templates, 20 transitions, 14 text effects, 9 fonts, 196 audio assets and 3 3D resources. Across 318 local entries: 199 bundled, 5 generated, 105 integrated-code and 9 reference-only. Opus Motion adds 895 records (617 motions, 148 styles, 97 transitions, 33 recipes). The repository now includes a local editor UI with multiple video/audio imports, a versioned multi-track timeline, basic clip operations, editable subtitle cues, timeline zoom and frame-accurate preview seeking, 100-step Undo/Redo history, a Remotion preview driven by the timeline, FFmpeg scene/silence analysis, optional local whisper.cpp segment transcription, local JSON project persistence, render progress and MP4 validation. The multi-track render smoke test passed in CI #418. Project Showcase research, storyboard, user screenshot upload and a dedicated Remotion render path have been added; CI #423 verified a real screenshot + audio MP4 render (540×960, 15.02 seconds). Remaining major gaps include transitions between source clips, professional audio mixing/ducking, AI shot selection, coherent automatic story assembly, an optional real LLM provider, automatic website screenshot capture and imported Poly Haven model/HDRI assets. The current edit planner/resource recommender and Showcase script draft are deterministic and must not be described as LLM-powered. Source media is never overwritten.


## APPNEST 30-second promotional video

Run `npm run render:appnest-promo` in CI after the verified CC0 audio assets are copied. The job downloads the CC0 Russian `ru_RU-denis-medium` Piper voice model after checking its model card, synthesizes the five supplied Russian narration lines locally (no cloud TTS subscription or paid API), and combines the voice, the bundled CC0 menu music loop and four verified CC0 sound cues as separate A1 timeline clips. Five Remotion scene compositions are edited together on the existing V1 multi-track timeline with 0.6-second fades, using the existing `cinematic-documentary` style, Inter/Space Grotesk fonts and Remotion fade transition. The final export is rendered by the existing `EditorVideo` composition at 1080×1920, 30 FPS, H.264/AAC, exactly 30 seconds. CI verifies FFprobe streams, full FFmpeg decode, audio loudness and representative audio windows, then uploads the MP4, contact sheet, SRT captions and QC report. The actual APPNEST logo is not bundled in this repository, so the end card uses a typographic APPNEST wordmark rather than inventing a logo.
