# Editing playbook

How to make short-form promo video that looks professionally edited. Applies to every video, not one project.

## 1. Think like an editor
- Story before code. Every video has ONE message and ONE call to action.
- The hook is the first 1.5 s. It must show a payoff, a question or a surprise. No logo-first openings.
- One idea per scene. If a scene needs two sentences to explain, split it.
- Show, do not tell: a visual (UI, object, motion, footage) in every scene. Text alone is a subtitle, not a scene.
- Something must visibly change at least every 1.5-2 s (new word, new element, camera move, color shift).
- No scene longer than 3 s without a change. Cut anything that does not serve the message.
- Cuts land on the beat. The end holds still long enough to read (>= 1.5 s).

## 2. Pipeline (every task)
Brief -> script -> storyboard (`docs/storyboards/`) -> assets (resolver/registry, user files) -> build -> render -> QA loop -> export -> report. Do not skip steps. Do not start building before the storyboard exists.

## 3. Platform specs (short vertical: Reels, Shorts, TikTok, Telegram)
- 1080x1920, 30 FPS, H.264 + AAC, yuv420p, `-movflags +faststart`.
- Safe area: x 90..990, y 220..1500. Platform UI covers the top 220 px and bottom 420 px.
- Length 15-30 s for ads. Burned-in captions, always (many watch muted).
- Loudness: -14 LUFS integrated, true peak <= -1 dBTP.

## 4. Rhythm and timing
- Beat grid: frames per beat = fps * 60 / BPM. Choose music at 110-128 BPM; at 120 BPM and 30 FPS one beat = 15 frames, a bar = 60 frames. Place cuts on beats, big changes on bar starts.
- Scene length 1.5-4 s. Vary lengths (2 s, 3 s, 3 s, 4 s) instead of identical slots.
- Entrances 10-16 frames, exits 8-10 frames, overlapping the next scene by ~6 frames.
- Never use linear easing for UI motion. Use Remotion `spring` (damping 12-20 for bouncy pop, 200 for smooth) or `Easing.bezier(0.2, 0.8, 0.2, 1)` for ease-out.
- Add overshoot and settle on pops (scale 0 -> 1.06 -> 1). Anticipation before big moves (pull back 4-6 frames).

## 5. Typography
- Max 2 font families, 3 weights. Hierarchy: one dominant element per scene; headline : secondary size ratio >= 1.6.
- Headline 84-110 px, supporting 56-64 px, UI text 32-44 px. Nothing informational under 40 px.
- Line height 1.05-1.15 for display text. Avoid long ALL-CAPS sentences; caps only for 1-3 word labels.
- Heavy geometric sans for captions (for example Manrope 800, Onest, Montserrat 800 — verify Cyrillic glyphs in a rendered still). Do not default to Inter for display text.
- Never put `\n` in strings. Use an array of lines or normal wrapping with `max-width`. Before using a string, check it renders in the final font with all glyphs.
- Fit text by measuring it (use `@remotion/layout-utils` `measureText`/`fitText` if installed; otherwise add it) and shrink to a minimum of 72 px. Never clip; never let text touch the edge (>= 90 px margin).
- Word-by-word caption reveal: stagger 3 frames per word, blur 12 -> 0 px, opacity 0.25 -> 1, translateY 16 -> 0. Accent color on the key word.

## 6. Color
- Each scene has its own palette: [background glow, accent]. Neighboring scenes must differ in hue.
- Max 2 accent colors per scene. White or near-white as base text. Contrast >= 4.5:1 against the actual (animated) background.
- Avoid the "navy background + cyan/lime neon + thin glow" default look unless the user asked for it. Prefer richer gradients, color-matched shadows, subtle grain (3-4%).

## 7. Motion vocabulary (use these, with these numbers)
- Blur-reveal in: blur 24 -> 0 px, scale 0.92 -> 1, translateY 60 -> 0, opacity 0 -> 1.
- Cross-blur transition: outgoing blur 0 -> 20 px + scale 1 -> 1.06 + fade; incoming starts 6 frames before the outgoing ends.
- Glass card: background rgba(255,255,255,0.08), backdrop-filter blur 40 px, 1 px inner border rgba(255,255,255,0.18), radius 48-64, soft colored shadow, 3D tilt up to 6 deg.
- Parallax drift: background streaks and glow move at 20-40% of foreground speed; whole scene scale 1 -> 1.04.
- Counters/gauges: ease-out over 30-45 frames, number uses tabular figures.
- Typing: 2-3 frames per character, blinking caret every 15 frames.
- Toggle/checkbox: spring with small overshoot, plus a soft click SFX on the same frame.
- Progress fill: ease-in-out, ends with a "done" pop.
- Camera push on a screen/monitor: scale 1 -> 1.15 with slight rotation, hold, then cut.
- Use the integrated library first (registry, 20 TransitionSeries presentations, text effects, Opus Motion, Onda effects, LUTs). Record the resource IDs in the storyboard.

## 8. Audio
- Pick music with a clear beat. Record its BPM and the beat grid in the storyboard.
- SFX: whoosh on exits, click on toggles/typing, rising hit before the CTA, a soft impact on big reveals. Keep SFX 6-10 dB below music peaks. Voice-over (if any) ducks music by 10-12 dB.
- Final step: two-pass `loudnorm` to I=-14, TP=-1, LRA=11. Always measure and report the numbers (`ffmpeg -i out.mp4 -af ebur128=peak=true -f null -`).
- Local TTS (Piper) is allowed. Word-level timing is NOT available from whisper segment captions; derive word timing from a timing table you write, or from audio amplitude, and do not claim word-level alignment you do not have.

## 9. Working from references
When the user gives reference videos or images: extract frames (`fps=1/2`), build a contact sheet, view it, and write `docs/references/<name>.md` with: layout grid, type, color logic, motion, pacing, audio loudness/BPM, what makes it work. Then implement the STYLE with new content. Never copy captions, characters, logos or music.

## 10. Format recipes

### A. UI cards + kinetic captions (reference style: glass UI cards, top captions)
Hero glass card per scene with real-looking UI (timer, graph, waveform, chat, checklist, gauge, progress). Big caption at the top with word-by-word blur reveal. Background glow changes hue every scene with diagonal light streaks. Persistent bottom bar (channel/handle/progress) so the lower third is never empty. Layout: caption y 300..560; card 860x560 centered at y ~1000; bar y 1340..1470. 5-8 scenes of 2-4 s.

### B. Product on a screen (dark room, glowing screen, "this took 30 minutes")
Needs REAL material: screen recordings or screenshots from the user. Composite the recording inside a monitor/phone frame in a stylized dark scene (soft rim light, glow bleeding onto the desk, shallow depth of field via blur on the background). Camera pushes in on the screen, cuts between UI states, large caption lower-center, small subtitle for context. If no recording exists, ask the user for one in a single short message and meanwhile build with generic placeholder UI clearly marked as placeholder.

### C. 3D animated story (characters, voice, captions)
Treat it as a 3D project, see section 11. Script it like a short film: 8-12 beats, each beat = one camera setup + one line of dialogue + one emotion. Captions are 2-4 words at a time, bottom-center, heavy weight, white with dark outline, active word accent. Cut every 1-2 s, alternate wide/close shots, punch-in on emotional beats, UI "insert" shots on a screen prop to explain the product.

## 11. 3D with code (React Three Fiber / @remotion/three)
Rules for determinism: all animation is a pure function of `useCurrentFrame()`. No `useFrame`-driven physics, no random without a seed.
Tiers — go up only when the lower tier passes QA:
1. Props and icons: rounded boxes, glossy app-icon cubes, phones, floating UI planes, spheres. `MeshPhysicalMaterial` (clearcoat 0.6-1, roughness 0.2-0.35). Three-point lighting (key, fill, rim) plus contact shadow and a gradient environment (generate with lightformers; do not rely on remote HDRIs). Camera orbit 15-30 deg over 3 s. Antialiasing on.
2. Stylized primitive characters: bodies from rounded boxes/capsules, spheres for eyes, matte clay-like material, a soft key light, a blurred colored background. Animate by hand: squash and stretch, anticipation, overshoot springs, head leads body by 2-3 frames, blink every 2-4 s, mouth flap driven by audio amplitude (`@remotion/media-utils` `visualizeAudio`/`getAudioData`). Build a turntable test first.
3. Imported glTF models (only with a verified CC0/MIT license recorded in `licenses/`): drive clips with `AnimationMixer.setTime(frame / fps)`.
4. AI-generated video or models are out of scope unless the user connects a provider; never pretend otherwise.
Acceptance for any 3D shot: stills at 4 camera angles/turntable positions, clearly volumetric (visible shading and soft shadow, not flat), no z-fighting or flicker between consecutive frames, no aliasing at 1080x1920, render time reported. If it fails, fall back one tier and say so in the report.
CI rendering: use the headless GL setting that works in this repo's CI (check `render:3d-smoke`; Remotion `gl` option, for example `angle`/`swangle`; confirm in the installed version's docs).

## 12. QA (mandatory)
Create `scripts/qa-video.mjs` (Node) if missing. Usage: `node scripts/qa-video.mjs <video.mp4> [target-seconds]`. It must:
- ffprobe: width/height/fps/codec/duration; fail if not 1080x1920, 30 fps, h264, or duration off by > 0.1 s.
- Loudness: ebur128 integrated and true peak; fail outside -15..-13 LUFS or above -1 dBTP.
- `blackdetect` and `freezedetect`: report any black frames and any frozen stretch longer than 1.0 s.
- Contact sheet (1 frame / 0.5 s) and per-second stills saved next to the video.
- Region check: for each sampled frame split into top/middle/bottom thirds and measure how much differs from the local background (luma variance); warn if the bottom third (y 1100..1500) is nearly empty for more than 1 s.
- Print a table and write `qa-report.md`.
Then YOU must open the contact sheet and stills and check by eye:
- Composition: safe zones, main element ~40-55% of height, lower half never empty, one dominant element.
- Text: nothing clipped/overlapping, no `\n`, all glyphs correct, sizes per section 5, contrast OK.
- Rhythm: change every 1.5-2 s, no near-duplicate neighbors, deliberate transitions, cuts on beats.
- Color: each scene differs from its neighbors; max 2 accents.
- Audio numbers reported.
Fix, re-render, look again. In the final message list: what you inspected, defects found, fixes, remaining weaknesses. Be honest if something is only mediocre.
