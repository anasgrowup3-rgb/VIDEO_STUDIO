# APP M / @app_1m — glass + 3D promo (20 seconds)

## Locked edit
1080×1920, 30 fps, 600 frames, H.264/AAC. Scene copy and exact boundaries are locked; do not rewrite or retime them.

| Scene | Frames | Time | Exact caption | Visual hero | Palette / composition |
|---|---:|---:|---|---|---|
| 1 | 0–59 | 0–2s | Каждый день выходят сотни приложений. | Five glossy rounded app tiles fanned in depth; slow 20° orbit | Deep petrol + mint; caption centered high, tiles fan across card |
| 2 | 60–119 | 2–4s | Какие из них реально нужны? | 3D magnifier over a search tile | Plum + rose; closer camera, stacked search results |
| 3 | 120–209 | 4–7s | Я тестирую их за тебя. | Three raised toggle modules with sequential spring activation | Warm umber + amber; caption high-left, controls lower/right |
| 4 | 210–299 | 7–10s | ИИ. Нейросети. Новые инструменты. | Two extruded floating chat bubbles at offset depths | Deep teal + aqua; centered caption and asymmetric chat bubbles |
| 5 | 300–389 | 10–13s | Обзоры и эксперименты. | 3D torus gauge fills over a glass verdict panel | Aubergine + lavender; caption right-side/lower offset |
| 6 | 390–479 | 13–16s | И собственные проекты. | Extruded progress bar and raised check mark | Forest + lime; smaller caption shifted inward, camera pulled back |
| 7 | 480–599 | 16–20s | Подписывайся. | Large 3D cylindrical CTA button with expanding torus rings | Midnight blue + sky; large CTA center, readable 4s hold |

Persistent bottom handle bar: @app_1m. Keep all essential text inside x=90..990 and y=220..1500. Informational card text >=40 px; list rows >=110 px; Phosphor duotone/fill icons 96–140 px. No star/plus placeholder glyphs.

## 3D / determinism
All hero motion is a pure function of current frame and spring/interpolate; no physics loop or unseeded randomness. Materials use MeshPhysicalMaterial with clearcoat >=0.8 and roughness around 0.25. Key/fill/rim lighting and a compact contact ellipse; no remote HDRI. Four-angle turntable is rendered before animation for all seven hero types. If any hero appears flat or flickers, simplify it and record the fallback.

## Transition plan (16 frames each, ease-in-out, adjacent motifs differ)
| Cut (frame) | Motif | Peak |
|---:|---|---|
| 44–59 | Perspective card flip on Y | Frame 52: low impact + short airy whoosh |
| 104–119 | Fly-through / luminous icon fills frame; retain a bright center highlight so the peak is not a blackout | Frame 112: low impact + short airy whoosh |
| 194–209 | Horizontal light sweep + slight chromatic color split | Frame 202: low impact + short airy whoosh |
| 284–299 | Match-cut: rounded hero form morphs into next hero silhouette | Frame 292: low impact + short airy whoosh |
| 374–389 | Zoom blur + two-frame white flash | Frame 382: low impact + short airy whoosh |
| 464–479 | Radial iris from center hero | Frame 472: low impact + short airy whoosh |

## Audio cue sheet (frame-accurate)
Music bed: checksum-verified CC0 loop, looped to 20s. Keep scene cuts on the established beat grid; final two-pass loudnorm I=-14 LUFS, TP=-2.5 dBFS ceiling target (verify final true peak <=-1 dBTP).

| Frame(s) | Visual event | Sound |
|---:|---|---|
| Each scene start + 0, 3, 6… frames | Each caption word enters in a 3-frame stagger | 40–80 ms soft tick/pop, deterministic LCG pitch variation ±2 semitones, approx -18 dBFS |
| 3, 63, 123, 213, 303, 393, 483 | Hero/icon entrance | Soft pop + low-level short whoosh |
| 130, 142, 154 | Three toggle activations | Short mechanical clicks |
| 44/52, 104/112, 194/202, 284/292, 374/382, 464/472 | Transition start / peak | Airy whoosh / low impact |
| 450–481 | Pre-CTA rise and button reveal | 1.05 s rising swell; impact on CTA appearance |
| 435 | Project completion mark | Quiet click/pop |

## Visual QA matrix
- Static scene stills: frames 30, 90, 165, 255, 345, 435, 540.
- Four-angle turntable: four views per hero at 0°, ~6.7°, ~13.3°, 20°.
- Transition stills: every cut sampled every 3 frames; inspect full 36-frame contact sheet.
- Check: all seven hero objects visibly volumetric, no flicker/z-fighting, no floor slab hiding UI, text never clipped, card labels >=40px, list rows >=110px, no repeated neighboring transition motif, channel bar persists, final CTA hold >=1.5s.
- Technical QA: 1080×1920, 30 fps, 600 frames, 20.0s, H.264/AAC, full decode, <50MB, loudness -15..-13 LUFS and true peak <=-1 dBTP.
