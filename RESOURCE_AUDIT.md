# Resource audit

Updated: 2026-12-06

## Reconciled local inventory

| Source | Entries |
|---|---:|
| Existing direct registry records | 110 |
| Bundled font catalog | 9 |
| CC0 audio catalog | 103 |
| Kenney jingles | 85 |
| FrameJam presets | 6 |
| Onda motion effects | 2 |
| **Unique local runtime resources** | **315** |

The baseline was 307 (110 + 9 + 103 + 85). The earlier 311 figure was an arithmetic/category reconciliation error and included editing recipes as if they were executable assets. Recipes and the remote Opus catalog remain separate from local asset totals. The audit now compares the runtime registry size with unique IDs and fails on duplicates.

## Category totals

| Category | Count |
|---|---:|
| Templates | 65 |
| Transitions | 20 |
| Text effects | 14 |
| Fonts | 9 |
| Audio | 196 |
| 2D/3D spatial assets | 3 |
| FrameJam styles | 6 |
| Onda motion effects | 2 |
| **Total** | **315** |

## Verification lifecycle

Every resource now exposes one of: DISCOVERED, DOWNLOADED, LICENSE_VERIFIED, INTEGRATED, RENDER_TESTED, VERIFIED. Legacy status fields remain for compatibility. Existing entries are mapped conservatively; remote references are never promoted merely because they are listed.

The new CI smoke test renders all six FrameJam styles and both Onda effects against generated footage through the existing EditorVideo composition. Each MP4 is checked by ffprobe for stream type, dimensions, duration and non-trivial output size. These eight imported resources are marked `integrated-code` / `VERIFIED` only after CI #434 passed all eight MP4 renders and ffprobe checks. The fixture is FFmpeg-generated test footage, not a real-world camera clip.

## FrameJam

- Upstream: https://github.com/moritzkremb/framejam
- Pinned commit: bc45364aff90ba931d350e931291940fdc6e604c
- MIT license and upstream notice retained in `vendor/framejam/LICENSE`.
- Six upstream `style.json` guides are vendored in `vendor/framejam/presets/`.
- Adapted into the existing style picker and searchable library. Applying a preset also selects compatible bundled font, transition and title effect.
- Real EditorVideo treatments: color/temperature adjustment, letterbox bars, scanlines, HUD, paper texture, evidence vignette, title palette and title card.
- User footage, fonts, music and SFX retain their separate licenses. Example media is not redistributed.

## Onda

- Upstream: https://github.com/degueba/onda
- Pinned commit: 3c814051269597b31fee1603bef7ccfb93d091b6
- MIT license retained in `vendor/onda/LICENSE`.
- BlurReveal and deterministic CameraShake adapted as Remotion components in `src/remotion/effects/`.
- BlurReveal drives the actual title entrance; CameraShake wraps the EditorVideo scene and uses Remotion seeded randomness. No additional npm dependency or second renderer was added.

## Other research decisions

- Existing Remotion/RenderComp resources remain in the current architecture and existing render suite.
- Opus Motion remains a pinned MIT integration; upstream catalog counts are not equivalent to locally verified resources.
- BRAG/Project Showcase stays separate from the footage editor.
- Poly Haven assets are CC0, but individual HDRIs/models have not yet been imported into a Remotion scene.
- Motion Primitives is a React/Tailwind UI library, not a video-effects pack.
- OriginKit was not imported because copied components/templates require separate permission.
- Remotion Bits was inspected but the checked repository tree did not contain a license file; it remains DISCOVERED only.

## Remaining resource work

1. Import a curated selection of Poly Haven CC0 HDRIs/models and render them in Remotion.
2. Add real LUT/color preset files and test their output against footage.
3. Evaluate more Onda transitions and component packs selectively, with per-component licensing and render evidence.
