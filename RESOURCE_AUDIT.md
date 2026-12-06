# Resource audit

Updated: 2026-12-06

## Runtime inventory

| Category | Unique entries |
|---|---:|
| Templates | 65 |
| Transitions | 20 |
| Text effects | 14 |
| Fonts | 9 |
| Audio | 196 |
| 2D/3D spatial assets | 3 |
| FrameJam styles | 6 |
| Onda motion effects | 2 |
| LUTs | 3 |
| **Total local executable/catalog resources** | **318** |

Reconciliation: 113 direct registry entries + 9 fonts + 103 CC0 sound effects + 85 Kenney jingles + 6 FrameJam styles + 2 Onda effects = 318 unique resources. Editing and hook recipes are editorial guidance, not executable media assets, and are not included in the 318 total. The 895-entry pinned Opus Motion catalog is reported separately (617 motions, 148 styles, 97 transitions, 33 recipes).

The registry audit checks unique IDs, required metadata and category counts. Reference-only Poly Haven and other external catalogs are not counted as integrated media.

## Hook and editing recipes

- 12 original, reusable hook recipes live in src/styles/hooks.ts.
- Coverage includes questions, curiosity/open loops, contrast, visual openings, action, storytelling, proof-first, three-beat retention and looped endings.
- Each recipe contains opening copy, visual direction, a retention beat, an ending pattern and suitable use cases.
- The editor Direction panel applies a selected recipe to the title, subtitle/visual direction and supporting caption/retention text.
- Unit tests verify exactly 12 unique recipes, complete fields and category coverage. CI #476 passed the hook unit tests. Browser-level upload → edit → save → reopen automation is not currently present.
- Recipes are editorial instructions and remain outside executable asset counts.

## LUTs

Three original 9×9×9 3D LUTs are included in public/luts/: Cinematic Neutral, Warm Film and Teal & Orange. They are authored for this project and dedicated to CC0 1.0 in public/luts/README.md. The editor offers them in its resource picker and export controls. FFmpeg's lut3d filter grades the rendered MP4; live preview is explicitly labelled ungraded.

CI #476 successfully rendered all three LUTs to 480×270, 2.00-second MP4s. For each preset, the first-frame hash differed from the matched ungraded encode and ffprobe validated output metadata. The real-footage test also confirmed an audio stream survives Warm Film export. CI #477 extends the three-preset LUT smoke test to include an AAC source track and requires ffprobe to confirm audio preservation for every LUT before registry status is promoted to VERIFIED.

## FrameJam

- Upstream: https://github.com/moritzkremb/framejam
- Pinned commit: bc45364aff90ba931d350e931291940fdc6e604c
- MIT license and upstream notice retained in vendor/framejam/LICENSE.
- Six upstream style.json guides are vendored in vendor/framejam/presets/.
- Adapted into the existing style picker and searchable library. Applying a preset selects compatible bundled font, transition and title effect.
- Actual EditorVideo treatments include color/temperature adjustment, letterbox bars, scanlines, HUD, paper texture, evidence vignette and title cards.
- Six FrameJam and two Onda MP4 exports passed ffprobe in CI #476 against generated footage.

## Onda

- Upstream: https://github.com/degueba/onda
- Pinned commit: 3c814051269597b31d350e931291940fdc6e604c
- MIT license retained in vendor/onda/LICENSE.
- BlurReveal and deterministic CameraShake are adapted as native Remotion components.
- Two Onda MP4 exports passed ffprobe in CI #476.

## Poly Haven decision

Poly Haven assets are CC0. No HDRI or model has been imported into this release. The existing ThreeDScene is a procedural Three.js composition; it does not currently load glTF models or environment maps. A credible integration would require new asset-loader paths, color-space/environment setup, file-size controls and dedicated real scene renders. Rather than add inert model/HDRI catalog entries or a large unverified binary dependency, Poly Haven remains reference-only. No Poly Haven item is counted as integrated.

## Other research decisions

- Existing Remotion/RenderComp resources remain in the current renderer and smoke suite.
- Opus Motion remains pinned to MIT commit 7bde15aa904671fb0a1a06c2d88e7012dbab2069; upstream counts are not locally verified resource counts.
- BRAG/Project Showcase remains separate from the footage editor.
- Motion Primitives is a React/Tailwind UI library, not a video-effects pack.
- OriginKit was not imported because copied components/templates require separate permission.
- Remotion Bits remains reference-only; no compatible upstream license file was found in the inspected tree.
- No additional Onda transitions were added: the existing two Onda effects are useful and verified; no further transition implementation was justified by the available compatible API and current editor composition.

## Verification vocabulary

DISCOVERED → DOWNLOADED → LICENSE_VERIFIED → INTEGRATED → RENDER_TESTED → VERIFIED.

A catalog entry or a successful TypeScript build does not qualify as VERIFIED. Dedicated CI render tests are the evidence gate for FrameJam, Onda and LUTs. Other legacy resources retain conservative mapped stages until their own applicable tests exist.
