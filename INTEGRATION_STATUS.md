# Integration status

Updated: 2026-12-06

| Tool/source | License / terms | Compatibility assessment | Current status |
|---|---|---|---|
| Remotion 4.0.548 | Source-available proprietary license; Free eligibility is conditional; Automator terms separate. | Existing renderer and compositions work. Commercial hosted editor/rendering use must be checked against current terms before launch. | INTEGRATED; CI render-tested |
| FFmpeg / ffprobe | Build/configuration-dependent LGPL/GPL and codec patent considerations. | Metadata, scene/silence analysis, audio extraction, MP4 export and output validation. | INTEGRATED; CI media-tested |
| Opus Motion Library | MIT; pinned commit `7bde15aa904671fb0a1a06c2d88e7012dbab2069`. | 617 motions, 148 styles, 97 transitions, 33 recipes. Catalog count is not proof every motion renders. | INTEGRATED; representative CI smoke-tested |
| BRAG | Repository MIT; bundled media has separate CC-BY/Kenney terms. | Research/storyboard workflow adapted into a separate Project Showcase mode; upstream HyperFrames runtime and bundled media are not copied. | ADAPTED; showcase render CI-tested |
| HyperFrames | Apache-2.0. | HTML/CSS/JS-to-video alternative; adding a second renderer would increase maintenance. | DISCOVERED; not installed |
| OriginKit | API key required for component-source retrieval; per-component terms/redistribution restrictions apply. | Mostly animated web components; only deterministic self-contained elements may adapt to Remotion. | DISCOVERED; no imports or API key used |
| Codex Agent Skills | Project-local Markdown skill; no runtime dependency. | Skill at `.agents/skills/video-studio-project-showcase/SKILL.md` guides research, claims review, media licensing and Remotion render. | ADDED |
| FrameJam styles | MIT; six original `style.json` manifests and upstream LICENSE vendored at pinned commit `bc45364aff90ba931d350e931291940fdc6e604c`. | Six styles adapted to existing Style Picker and EditorVideo export; selects bundled fonts/transitions/effects and applies deterministic color/overlay/title treatments. No FrameJam runtime installed. | INTEGRATED; six MP4 renders + ffprobe VERIFIED |
| Onda Remotion components | MIT; LICENSE retained at pinned commit `3c814051269597b31fee1603bef7ccfb93d091b6`. | BlurReveal title entrance and deterministic CameraShake adapted as native Remotion components; no additional runtime dependency. | INTEGRATED; two MP4 renders + ffprobe VERIFIED |
| Motion Primitives | MIT. | React + Motion + Tailwind UI components, not a video-effect library. | DISCOVERED; not installed |
| Awesome Remotion | Curated index; each entry has its own license. | Discovery resource, not a distributable package. Review maintenance and license per project. | DISCOVERED; index only |
| whisper.cpp | MIT; model weights have separate terms. | Optional local CLI, FFmpeg extraction and timestamped segment JSON parser. User supplies executable/model. | INTEGRATED in code; parser tested; model execution pending |
| faster-whisper | MIT; model weights have separate terms. | Python/CTranslate2 alternative with word timestamps/VAD; heavier than current Node stack. | EVALUATED; not installed |
| Poly Haven | Assets CC0; API free for commercial use with unique User-Agent and visible Powered by credit. | Suitable for opt-in 3D model/HDRI browser; downloaded files must be validated before render. | DISCOVERED; no assets imported |
| Remotion Resources | Individual licenses vary; Remotion license applies separately. | Includes free/open and paid resources; review item-by-item, no bulk installation. | DISCOVERED |

## Verification notes

- CI #435 completed successfully on `main` at `0c47f433d72d2a3863c0f814a3805d60691a53aa` (Actions run `47672015279`).
- The successful job ran TypeScript build, UI build, unit tests, registry audit, media integration, editor/resource/timeline/showcase/font/audio/3D/transition/template/Opus render smoke commands.
- The FrameJam and Onda claims above are based on the eight actual MP4 renders and ffprobe checks recorded in `TEST_REPORT.md`; their footage fixture was generated with FFmpeg, not recorded camera footage.
- No LUT files have been imported or proven to affect exported frames.
- No Poly Haven HDRI or model has been imported or rendered in the editor.
- No additional Onda transition has been accepted as integrated without an identified compatible implementation and render test.
- The existing style recipes are editorial presets, not executable media assets. Opus recipe catalog counts remain separate from the local runtime resource total.
- The editor's full upload → edit → save → reopen workflow has not been verified end-to-end in a browser against real user footage.

## Research sources

- BRAG: https://github.com/latent-spaces/brag
- OriginKit: https://www.originkit.dev/ and https://www.originkit.dev/docs/account-billing
- FrameJam: https://github.com/moritzkremb/framejam
- Motion Primitives: https://github.com/ibelick/motion-primitives
- Awesome Remotion: https://github.com/topics/awesome-remotion
- whisper.cpp: https://github.com/ggml-org/whisper.cpp
- faster-whisper: https://github.com/SYSTRAN/faster-whisper
- HyperFrames: https://github.com/heygen-com/hyperframes
- Poly Haven API: https://polyhaven.com/our-api
- Remotion license: https://www.remotion.dev/docs/license/pricing
