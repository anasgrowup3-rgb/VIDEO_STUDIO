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