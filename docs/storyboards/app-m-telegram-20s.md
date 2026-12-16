# APP M (@app_1m) — 20s glass UI Telegram advertisement

## Brief
- Objective: introduce @app_1m and convert Russian-speaking viewers interested in apps, AI, neural networks, reviews, experiments and practical personal projects.
- Delivery: 1080×1920, 30fps, exactly 600 frames / 20.0s, H.264 + AAC, yuv420p, faststart, MP4 <50 MB.
- One central 860×560 glass UI card per scene, large headline, persistent channel bar from frame 0.
- Copy is exact as supplied; no fake product names, statistics or logos.

## Timing and beat grid
- Music source candidate: repository SHA-256-verified CC0 1.0 menu-loop.ogg, copied by npm run assets:copy-cc0-music.
- Tempo target: 120 BPM; 30fps gives 15 frames/beat and 60 frames/bar. Verify the actual source tempo before final render; if different, retime cuts to the measured beat grid without changing 600 frames.
- Scene starts: 0, 60, 120, 210, 300, 390, 480 frames. At 120 BPM these are bar/beat boundaries.
- Durations: 60, 60, 90, 90, 90, 90, 120 frames.
- Card entrance: 14-frame spring, translateY 60→0, scale .92→1, blur 24→0.
- Card exit: 10-frame blur 0→20, scale 1→1.06. Cross-blur overlap 6 frames; no plain fade.
- Headline words: 3-frame stagger, blur 12→0, opacity .25→1, spring easing.
- Scene 1 camera push: 1→1.04. Grain 3–4%; diagonal light rays and hue-specific glow.

## Shared layout and typography
- Safe area x=90..990, y=220..1500.
- Headline y=300..560, max two lines, 84–96px, weight 800; key word uses scene accent.
- Card 860×560 centered around y=1000, radius 56, rgba(255,255,255,.08), 40px backdrop blur, 1px rgba(255,255,255,.18) border, soft colored shadow, tilt <=6°.
- Persistent channel bar x=110..970, y=1340..1470. Neutral outline avatar (no invented logo), @app_1m and progress line across 600 frames.
- Display family: bundled Montserrat Variable 800 with Cyrillic coverage. Verify glyphs in rendered stills. Do not use Inter for display.
- Neutral geometric CSS/SVG glyphs only; no emoji or unverified third-party icon package. Any future icon package must be MIT/ISC and its license copied to licenses/.
- One design-token module owns colors, typography, spacing, safe zones, durations and motion constants.

## Scene-by-scene storyboard

### 01 — 00:00–00:02 (frames 0–59)
- Exact headline: «Каждый день выходят сотни приложений.»
- Card: five neutral app tiles in a layered fan; geometric symbols only.
- Palette: deep navy background, sky-blue accent.
- Camera: slow 1→1.04 push. Persistent @app_1m bar appears immediately and remains.
- Audio: beat-synced opening impact; music starts on beat.

### 02 — 00:02–00:04 (frames 60–119)
- Exact headline: «Какие из них реально нужны?»
- Card: search field types «лучшие ИИ-приложения»; generic result rows slide into view.
- Palette: raspberry background, pink accent.
- Audio: typing ticks and cross-blur whoosh.

### 03 — 00:04–00:07 (frames 120–209)
- Exact headline: «Я тестирую их за тебя.»
- Card: checklist «Польза», «Скорость», «Удобство»; toggles activate sequentially with spring overshoot.
- Palette: amber background, yellow accent.
- Audio: three quiet toggle clicks on activation frames.

### 04 — 00:07–00:10 (frames 210–299)
- Exact headline: «ИИ. Нейросети. Новые инструменты.»
- Card: generic chat UI, user message, typing dots, concise abstract reply blocks; no named service.
- Palette: teal background, mint accent.
- Audio: typing ticks and subtle whoosh.

### 05 — 00:10–00:13 (frames 300–389)
- Exact headline: «Обзоры и эксперименты.»
- Card: generic verdict panel, animated qualitative gauge, three neutral pros/cons chips; no numbers, brands or invented metrics.
- Palette: violet background, lilac accent.
- Audio: restrained reveal impact.

### 06 — 00:13–00:16 (frames 390–479)
- Exact headline: «И собственные проекты.»
- Card: abstract build progress fills to 100%; «Готово» status pill pops in.
- Palette: green background, lime accent.
- Audio: rising pre-CTA impact near end of scene.

### 07 — 00:16–00:20 (frames 480–599)
- Exact headline: «Подписывайся.»
- Card transforms into large button «Подписаться на @app_1m» with pulsing ring. CTA remains readable in final 45 frames (1.5s minimum).
- Palette: blue background, sky-blue accent.
- Audio: impact on CTA; music resolves cleanly.

## Three-stage quality gate
- A. Render seven full-resolution static scene stills before animation. Inspect Cyrillic glyphs, clipping, safe zones, card visibility, lower-third occupancy, palette separation, card size and exact copy. Fix before animation.
- B. Render silent 600-frame video; create contact sheet at 2fps (one frame per 0.5s) and inspect. Check cross-blur overlaps, lower-region occupancy, scene differentiation, word timing and CTA hold. Fix before audio.
- C. Add verified CC0 loop and generated/verified CC0 SFX; apply two-pass loudnorm I=-14 LUFS, TP=-1 dBTP, LRA=11. Run node scripts/qa-video.mjs <file> 20, decode all frames, verify AAC/H.264 and file size <50 MB. Open contact sheet and stills and record human review in qa-report.md.

## Acceptance notes
- The menu loop's true BPM must be measured from the bundled source before stating it as fact. If it is incompatible with scene cuts, select a verified CC0 loop whose measured beat grid supports the timing.
- No render is complete until all three stages are actually executed and inspected.
## Revision 2 — true 3D, transition language and frame-accurate sound map

- Hero object per scene: five glossy fan tiles; magnifier; three extruded toggle pills; two chat bubbles at offset depths; 3D gauge torus; extruded progress bar + check; extruded CTA button + expanding rings.
- 3D tier: 1 only. Use deterministic frame-driven transforms, MeshPhysicalMaterial clearcoat .8 / roughness .25, key/fill/rim lighting, ground contact shadow and gradient/dark environment. Camera angle changes per scene. Do not claim turntable acceptance until four-angle stills are rendered and visually inspected.
- Cards: information labels are >=40px; list rows >=110px; icon glyphs are 96–140px, Phosphor duotone/fill in gradient tiles. Hero objects intentionally overlap card boundaries.
- Headline layout changes: scene 3 bottom; scene 5 lower/right; scene 6 smaller and offset. Channel bar remains at y=1340.
- Transitions (16 frames each, frames listed as transition start -> peak frame at +8): scene 1->2: light sweep/chromatic fringe (44->52); 2->3: circular reveal (104->112); 3->4: Y flip (194->202); 4->5: zoom flash (284->292); 5->6: diagonal light wipe (374->382); 6->7: radial button-origin reveal (464->472). Motion blur uses 8 samples. Distinct transitions, no adjacent repeats.
- Scene 1 fan orbit 20° across its shot; magnifier/phone, toggles, bubbles, gauge, progress/check and CTA rings animate as deterministic functions of local frame.

### Frame -> sound cue sheet (30fps)

| Frame(s) | Visual event | Sound |
|---:|---|---|
| 0 | music bed begins | CC0 music, beat-aligned |
| 0, 60, 120, 210, 300, 390, 480 | headline first word / scene starts | 40–80ms seeded pitch tick, ±2 semitones, approx -18 dBFS |
| 0–12 | each headline word, every 3 frames from scene start | 40–80ms seeded pitch tick at the exact word reveal frame |
| 3, 63, 123, 213, 303, 393, 483 | 3D hero enters | soft pop + low-level short whoosh |
| 44–60 | light sweep transition | whoosh; low impact at frame 52 |
| 104–120 | circular reveal | whoosh; low impact at frame 112 |
| 194–210 | Y card flip | whoosh; low impact at frame 202 |
| 284–300 | zoom flash | whoosh; low impact at frame 292 |
| 374–390 | diagonal wipe | whoosh; low impact at frame 382 |
| 464–480 | radial CTA-origin reveal | 1s rising sweep; low impact at frame 472 |
| 130, 142, 154 | usefulness/speed/ease toggles | quiet mechanical click, synchronized to toggle on |
| 255 | chat response appears | quiet pop |
| 435 | completion/check stamp | short print/click impact |
| 480 | CTA button appears | strong but music-safe impact |
| 588–599 | end hold | music resolves, no new loud transient |

Word-tick generator uses fixed seed and per-word frame table. Final mix must remain -15..-13 LUFS integrated and <= -1 dBTP. SFX peak target is 6–10 dB below music peaks. All transition impacts are ducked under the music.

## Revision 3 — final transition order and sound events

Transition order in the implementation is:
1. Frames 44–59: light stripe / brief color fringe.
2. Frames 104–119: fly-through zoom into the next scene's color.
3. Frames 194–209: perspective Y card flip.
4. Frames 284–299: zoom blur with a short flash.
5. Frames 374–389: match-cut style central object/radial shape morph.
6. Frames 464–479: circular reveal expanding from the CTA hero.
Each is eased with smoothstep ease-in-out and the hero render uses CameraMotionBlur (8 samples).

Audio generator implementation:
- Word ticks are scheduled from exact title word indices at 3-frame intervals; each tick is 60ms, fixed-seed pitch offset ±2 semitones, base amplitude 0.126 (-18dBFS).
- Hero entrances add a soft pop and 280ms low-level whoosh; transition peaks add a 420ms whoosh and 180ms low impact; toggle clicks are at frames 130, 142, 154; CTA riser begins at frame 450 and runs for about one second, with impact at frame 472 and button pop at frame 483.
- Verify the generated final mix with ebur128/true-peak; the old -13.9 LUFS figure applies to the previous render only and must not be reused as the new render's measurement.

Implementation note: the match-cut transition (frames 374–389) is a square hero-tile morph that rotates and expands to fill the frame; it is deliberately distinct from the final circular CTA-origin reveal (frames 464–479). The zoom-blur transition includes a two-frame white peak flash. The light-sweep transition uses offset red/blue fringe bands for a restrained chromatic split.
