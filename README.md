# VIDEO_STUDIO

AI-assisted video editing workspace built on TypeScript, React, Remotion and FFmpeg.

## Integrated resource library

The searchable registry currently contains 313 catalog entries (306 executable assets/components and 7 reference-only entries). Counts are registry entries: 4 local editor-ready compositions are snapshots of components also present in the upstream RenderComp pack.. The searchable registry is in `src/assets/registry.ts`; AI selection is implemented in `src/assets/ai-resolver.ts`, concrete component/asset resolution is in `src/assets/apply-resource.ts`, and selected resource IDs plus a recommended template are included in each generated edit plan.

| Resource group | Integrated assets |
|---|---|
| Remotion templates | 65 integrated templates: 50 MIT-licensed RenderComp templates, the vertical QuoteShorts template, 4 local MIT compositions, 3 Curvable motion backgrounds and 7 Curvable text animations. |
| Fonts | Inter 400/600/700, Roboto Mono 400/700, and 12 variable families (Inter, Montserrat, Space Grotesk, Roboto, Oswald, DM Sans, Manrope, Plus Jakarta Sans, Nunito Sans, Lora, Playfair Display, Archivo): 17 catalogued faces across 14 font families, with real self-hosted WOFF2 binaries installed from Fontsource packages. All included families declare SIL OFL 1.1. |
| Transitions | 20 executable Remotion TransitionSeries presentations: fade, slide, wipe, flip, clock wipe, iris, cube, dissolve, zoom-in-out, cross zoom, linear blur, blur slide, film burn, ripple, swap, push cut, dreamy zoom, book flip, crosswarp, zoom blur. Each has its own Remotion Studio composition and a dedicated still-render smoke check. |
| Typography / 2D motion | 7 integrated text/typography overlays: 4 project effects and 3 MIT RenderComp overlays. The 7 Curvable text animations are available as standalone templates. |
| 3D motion | CSS 3D parallax card and a real React Three Fiber / Three.js scene. |
| Sound effects | 103 selected CC0 OGG sound effects, copied from a pinned source submodule only after checking its per-file manifest and CC0 declaration. |
| Music | 2 CC0 OGG background loops plus 85 short CC0 Kenney musical cues/jingles, copied from pinned sources and SHA-256 indexed. The 85 cues are short stingers, not full-length background tracks. |
| Original audio | 5 project-generated WAV cues: click, pop, impact, whoosh, ambient pulse. |
| Style recipes | 20 executable editing recipes for documentary, creator short-form, product, travel, sports, podcast, fashion, gaming, food, corporate, real estate, beauty and more. |

The AI resolver returns usable resources only; reference-only entries are never offered as already integrated. The external Remotion resource catalog, Poly Haven models/HDRIs and the broader Kenney audio pack remain reference-only until individual assets are imported and checked.

## Pinned external sources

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
- 65 integrated template compositions, 7 text-effect compositions, 2 spatial compositions and 20 individual transition preview compositions, grouped in Remotion Studio.

## Setup

Requirements:
- Node.js 22+
- FFmpeg and ffprobe on PATH for media analysis and final exports
- Git with submodule support

```bash
git clone --recurse-submodules https://github.com/anasgrowup3-rgb/VIDEO_STUDIO.git
cd VIDEO_STUDIO
npm install
npm run assets:verify-fonts
npm run assets:generate-audio
npm run assets:copy-cc0-audio
npm run assets:copy-cc0-music
npm run assets:copy-kenney-jingles
npm run app
```

If the repository was cloned without submodules, run `git submodule update --init --recursive`.

## Run the editor UI

- `npm run app` — starts the API on `http://localhost:3001` and the editor UI on `http://localhost:5173`.
- `npm run api:dev` — API only.
- `npm run ui:dev` — Vite UI only.

## Commands

- `npm run build` — strict TypeScript check, including the imported template source.
- `npm test` — unit tests for interview validation, edit planning, resource licensing and AI search.
- `npm run assets:verify-fonts` — verify all 14 Fontsource packages and the installed WOFF2 binaries.
- `npm run assets:generate-audio` — generate five original WAV cues.
- `npm run assets:copy-cc0-audio` — copy selected CC0 OGG SFX after license-manifest checks.
- `npm run assets:copy-cc0-music` — copy CC0 loops after SHA-256 verification.
- `npm run assets:copy-kenney-jingles` — copy 85 CC0 music cues from the pinned Kenney pack.
- `npm run assets:verify-audio` — ffprobe all copied audio files and check their SHA-256 manifests.
- `npm run render:smoke`, `render:audio-smoke`, `render:cc0-audio-smoke`, `render:music-smoke`, `render:kenney-jingles-smoke`, `render:3d-smoke`, `render:transitions-smoke`, `render:quote-smoke`, `render:rendercomp-smoke` — real render checks.
- `npm run render:templates-smoke` — bundle once and render a one-second animation clip from all 65 integrated templates, 7 text effects and 2 spatial components, plus still frames for all 20 Remotion transitions. Smoke videos render at 50% scale to keep CI practical; final exports remain full resolution.
- `npm run render` — render the Main composition to `out/video.mp4`.

## CI

GitHub Actions checks installation, all 14 font packages and WOFF2 binaries, TypeScript, unit tests, UI build, FFmpeg media analysis, source submodules, generated audio, CC0 file copying, and real Remotion video renders for all 65 templates, 7 text effects and 2 spatial components, plus the full 20-transition gallery. Long smoke renders use half scale only; the editor export path is not scaled down. A green CI run is the verification gate; TypeScript alone is not treated as proof of render compatibility.

## Licensing

- All 12 variable families plus static Inter and Roboto Mono: SIL Open Font License 1.1; the exact upstream notices are stored in `licenses/*-OFL.txt`.
- RenderComp template pack: MIT; see `licenses/RENDERCOMP_50_TEMPLATES_MIT.txt`.
- QuoteShorts: MIT; see `licenses/REMOTION_QUOTE_SHORTS_MIT.txt`.
- Three.js starter adaptation: MIT; see `licenses/REMOTION_TEMPLATE_THREE_MIT.txt`.
- Selected CC0 sound effects: per-file CC0 1.0 inventory in `licenses/CC0_SFX_SOURCES.md`.
- CC0 music loops: source and terms in `licenses/CC0_MUSIC_SOURCES.md`.
- Kenney's 85 CC0 music jingles: full license in `licenses/KENNEY_MUSIC_JINGLES_CC0_FULL.txt`.
- Remotion packages: comply with Remotion's current Free License eligibility or Company License terms. See https://www.remotion.dev/license.
- Original generated audio: project-generated cues, not third-party recordings.

## Current limitations

The library contains 65 integrated templates, 20 executable Remotion transitions, 17 font faces across 14 families, 7 text effects, 2 spatial components, 103 CC0 sound effects, 87 CC0 music assets/cues and 20 style recipes. The repository now includes a working local single-clip editor UI: video upload, browser preview, non-destructive in/out points, style selection, searchable resource application, edit-plan generation, render progress and MP4 output validation. The edit planner now selects concrete transition, typography, font and audio resource IDs and applies those selections to the editor. Choosing a full template shows a real rendered still preview and exports that standalone Remotion composition; it does not pretend to composite the uploaded source clip into a template that was not authored for video input. It is not yet a full nonlinear editor: multi-track/multi-clip timeline editing, project persistence, speech transcription, AI shot selection, automatic story assembly, and imported Poly Haven 3D model/HDRI files remain to be implemented and verified. Source media is never overwritten.
