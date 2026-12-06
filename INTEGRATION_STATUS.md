# Integration status

Updated: 2026-12-06

| Tool/source | License / terms | Compatibility assessment | Current status |
|---|---|---|---|
| Remotion 4.0.548 | Proprietary source-available license; free eligibility is conditional. Automator pricing is documented separately. | Existing renderer works and is deeply integrated. Commercial hosted editor/rendering use must be checked against current Automator terms before launch. | INTEGRATED; CI render-tested |
| FFmpeg / ffprobe | Build/configuration-dependent LGPL/GPL and codec patent considerations. | Existing metadata, scene/silence analysis and MP4 export. | INTEGRATED; CI media-tested |
| Opus Motion Library | MIT; pinned commit 7bde15aa904671fb0a1a06c2d88e7012dbab2069. | Existing CLI adapter; transparent WebM and full-frame MP4 render paths. | INTEGRATED; CI smoke-tested (not every motion) |
| BRAG | Repository MIT; bundled media credits include CC-BY music and Kenney SFX. | Agent skill that uses Hyperframes; not a standalone API or drop-in editor component. Separate Project Showcase orchestration needed. | DISCOVERED / LICENSE REVIEW |
| HyperFrames | Apache-2.0. | HTML/CSS/JS-to-video pipeline; viable optional showcase adapter, but a second renderer increases maintenance. | DISCOVERED |
| OriginKit | Public catalog; API key required to fetch component source via its MCP plugin. Individual component licensing/redistribution terms require explicit verification. | Mostly animated web UI; only self-contained deterministic components might adapt to Remotion. | DISCOVERED; no imports |
| BRAG MCP/Agent Skills | Skill available for Codex and other agents; source repository MIT. | Can guide project research/storyboarding; execution needs Node 22+ and HyperFrames CLI in upstream full flow. | Evaluated, not installed |
| FrameJam | MIT. Local review app/MCP; unauthenticated local service binds loopback by default. | Works with Remotion renders for frame-accurate human review; optional developer tool, not rendering engine. | DISCOVERED |
| Motion Primitives | MIT. | React + Motion + Tailwind interface components; useful for editor UI only after dependency review, not a Remotion resource pack. | DISCOVERED |
| whisper.cpp | MIT; model weights have separate model terms. | Optional local CLI adapter with executable/model env configuration, availability probe, FFmpeg audio extraction and timestamped segment JSON parsing. Model must be supplied by the user. | INTEGRATED in code; CI build/UI passed; model-dependent transcription not tested |
| faster-whisper | MIT; model weights have separate terms. | Python/CTranslate2 dependency, word timestamps and VAD; heavier than whisper.cpp for current Node/Remotion stack. | Candidate, not installed |
| Poly Haven | Assets CC0; public API free including commercial use, but live API requires unique User-Agent and visible Powered by Poly Haven credit. | Suitable for opt-in model/HDRI browser; download and convert asset files before deterministic Remotion render. | DISCOVERED |
| Remotion Resources | Individual package/template licenses vary; Remotion itself has separate license. | Review item-by-item; do not bulk install. | DISCOVERED |

## Research sources
- BRAG repository and install/workflow: https://github.com/latent-spaces/brag
- OriginKit MCP integration and API-key requirement: https://github.com/vellum-ai/originkit
- OriginKit terms: https://www.originkit.dev/docs/account-billing
- FrameJam project: https://github.com/moritzkremb/framejam
- Motion Primitives: https://github.com/ibelick/motion-primitives
- whisper.cpp: https://github.com/ggml-org/whisper.cpp
- faster-whisper: https://github.com/SYSTRAN/faster-whisper
- HyperFrames: https://github.com/heygen-com/hyperframes
- Poly Haven API: https://polyhaven.com/our-api
- Remotion license: https://www.remotion.dev/docs/license/pricing
