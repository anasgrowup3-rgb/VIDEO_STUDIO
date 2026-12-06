# Integration status

Updated: 2026-12-06

| Tool/source | License / terms | Compatibility | Status |
|---|---|---|---|
| Remotion 4.0.548 | Source-available proprietary; free eligibility conditional; Automator terms separate | Existing renderer and compositions; commercial hosted use requires checking current terms | INTEGRATED; CI render-tested |
| FFmpeg / ffprobe | Build/configuration-dependent LGPL/GPL and codec patent considerations | Analysis, audio extraction, MP4 export, LUT grading and output validation | INTEGRATED; CI media-tested |
| Opus Motion Library | MIT; pinned `7bde15aa904671fb0a1a06c2d88e7012dbab2069` | 617 motions, 148 styles, 97 transitions, 33 recipes; representative render smoke | INTEGRATED; representative CI smoke-tested |
| FrameJam | MIT; pinned `bc45364aff90ba931d350e931291940fdc6e604c` | Six style manifests adapted to Style Picker and EditorVideo | VERIFIED; six MP4 renders + ffprobe in CI #435 |
| Onda | MIT; pinned `3c814051269597b31fee1603bef7ccfb93d091b6` | BlurReveal title entrance and deterministic CameraShake in EditorVideo | VERIFIED; two MP4 renders + ffprobe in CI #435 |
| VIDEO_STUDIO LUT presets | Original project-authored LUTs; CC0 1.0 | Three 9×9×9 .cube files; FFmpeg lut3d post-render grading; UI resource picker and export control | INTEGRATED; CI #475 failed before the LUT render step; rerun required |
| Hook recipes | Original project editorial content | 12 opening/retention/ending patterns connected to Direction controls | INTEGRATED; hook-library unit tests passed in CI #475; editor/browser workflow not yet E2E-verified |
| Poly Haven | Assets CC0; live API requires unique User-Agent and visible credit | Existing ThreeDScene lacks HDRI and glTF model loader; no imported asset would be executable yet | DISCOVERED / reference-only; intentionally not bundled |
| whisper.cpp | MIT; model weights have separate terms | Optional local CLI, FFmpeg extraction and timestamped segment parser | INTEGRATED in code; parser tested; user model execution optional |
| BRAG | Repository MIT; media has separate licenses | Project Showcase workflow adapted separately | ADAPTED; showcase render CI-tested |
| HyperFrames | Apache-2.0 | Separate HTML-to-video runtime would duplicate Remotion | DISCOVERED; not installed |
| Motion Primitives | MIT | React + Motion + Tailwind UI, not a video effect pack | DISCOVERED; not installed |
| OriginKit | API key and per-component terms | Source retrieval/redistribution restrictions | DISCOVERED; not imported |
| Remotion Bits | Upstream terms not sufficiently verified | No import into current editor | DISCOVERED; not installed |

## Real-footage sample rights

The CI real-footage test uses “Grass and sunshine” by HendrixHammer, Wikimedia Commons, CC BY-SA 4.0:
https://commons.wikimedia.org/wiki/File:Grass_and_sunshine.webm

The test trims/transcodes a short sample for a temporary render, retains the attribution/license information here, and removes the downloaded media after the run. Any distributed adaptation must retain attribution and comply with CC BY-SA 4.0. The source clip shows natural grass and sunlight; no model/person release is implicated by the visible subject.

## Scope decisions

- No additional Onda transitions were integrated: current two effects already provide distinct useful motion treatments and have real export evidence.
- No Poly Haven model/HDRI was imported because the existing scene has no glTF/environment-map loading path. Building that loader solely to add optional assets would expand the release surface and require separate compatibility/visual testing; inert catalog entries are deliberately avoided.
- Live Remotion preview is not color-LUT graded; the selected LUT is applied during final MP4 export and the UI states this clearly.
- Commercial use of Remotion and FFmpeg distribution must follow their respective current license/codec obligations.
