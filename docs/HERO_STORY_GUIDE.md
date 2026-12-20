# One-hero storytelling

Strong short videos have one hero who lives through the whole video. Slides (headline + small object) lose to this.

## Choose the hero
- A simple abstract character tied to the product idea: soft glossy blob, speech bubble, cube, droplet, pill. Two small eyes (they create life). Brand accent color. No copyrighted characters.
- Define in one line: personality, what it wants, what pressures it.

## Emotion map
Assign every scene one emotion: curious, worried, squeezed, shocked, determined, relieved, proud. Show it by shape and motion, not by text.

## Animation vocabulary (frames at 30 FPS)
- Idle: breathing scale +/-2% over 90 frames; blink every 60-120 frames (4 frames closed); eyes look at the current point of interest.
- Squash and stretch: scale 1.0 -> 1.15 x 0.88 over 6 frames, overshoot, settle in 8 frames. Anticipation before big moves (pull back 4-6 frames). Reaction delay 3-5 frames after an event.
- Morph: the hero turns into a shape that carries meaning (an exclamation mark, a check mark, a shield) and the next scene starts from that shape (match cut).
- Hit reaction: quick squeeze 6 frames plus a small shake when pressure objects touch it.

## Implementation
- Default: SVG/CSS soft shape (radial gradient fill, specular highlight, feGaussianBlur on the edge, morph by interpolating path points or border-radius), eyes as separate elements. It needs no WebGL and renders reliably in CI.
- Use React Three Fiber only if headless GL is proven to work in this repo's CI, and only for glossy 3D props.

## Interaction and depth
- The hero reacts to objects: objects pass behind or in front, the hero looks at them, gets pushed, catches them.
- Three depth layers: blurred background, sharp hero layer, foreground objects with parallax. Camera always moves slightly.

## Composition
- Hero 35-55% of frame height, dominant object >= 55% of height in each scene, full-bleed gradient background, no empty zones, text <= 6 words, UI text >= 36 px.

## Acceptance
- Pose sheet: stills of at least 6 emotions; the look is consistent.
- The hero visibly changes shape or state in at least 3 scenes.
- Contact sheet shows no two near-identical consecutive frames longer than 1 s.
