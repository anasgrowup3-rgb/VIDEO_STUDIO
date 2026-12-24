# APP M cinematic quality pass — storyboard & implementation contract

## Reference audit
Source MP4: the user-provided 21.7s, 1080x1920, 30fps H.264/AAC sample.
Observed defects: near-static title hierarchy; repeated centered robot pose; cards compete with the hero; scene changes feel like title/card swaps rather than camera-led story beats; captions accumulate in a narrow lower strip; sound is extremely quiet (measured -30.1 LUFS integrated, -20.2 dBTP).

## Scope
Improve the existing Remotion composition `AppMWorldPromo22` in VIDEO_STUDIO. Preserve the project, all other compositions, and the existing source media. Do not create a separate app or alter APPNEST.

## Story beats (660 frames / 22 seconds)
- 0–90: hook — camera approaches through the field; hero enters with anticipation and settles; one short headline, no stacked cards.
- 90–210: NEURO DUO — camera arcs around the hero; challenge orb travels between two hero instances; one clear product label.
- 210–330: Влияние — hero lands/gestures; radial influence waves react in depth; keep the label and supporting line separated from the hero.
- 330–450: Who Knows Me — camera cranes past a string of ten question bubbles; hero points/waves; one legible supporting line.
- 450–660: finale — three product markers converge into a single brand lockup; camera pulls back; hero celebrates; hold CTA long enough to read.

## Visual system
One continuous 3D world, no hard scene cuts. Four depth bands (foreground particles, hero/product objects, midground light architecture, sky dome). Camera path remains one Catmull-Rom curve with frame-derived ease and subtle local push/orbit. Each product beat uses a distinct motion motif: pass/hand-off, expanding wave, question-bubble reveal, converging orbit. Keep a single dominant hero and limit supporting copy.

## Character
Build the robot directly from rounded Three.js geometry in the existing scene: oversized rounded head, inset glossy screen, two luminous rounded eyes, side M badge, compact torso, articulated capsule arms, short legs, contact shadow. Animate from frame only; no wall-clock time or unseeded randomness.

## Audio
Use only existing project-owned APP M audio files already referenced by `AppMChannelFilm`: music bed and the hit/impact/portal/click/rise cues. Add a frame-indexed cue map with soft gain staging and fades. Preserve the original assets.

## QA gates
1. Build and unit tests.
2. Render the composition test at 540x960 / 30fps if supported; inspect keyframes and contact sheet.
3. Final render 1080x1920 / 30fps / 22s with H.264 + AAC; inspect MP4, all transition neighborhoods, black/freeze detection, audio loudness (target -14 LUFS, <= -1 dBTP), and report exact limitations.
4. Do not claim a render or visual quality check that was not actually completed.
