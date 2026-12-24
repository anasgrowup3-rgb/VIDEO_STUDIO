# APP M cinematic promo — code review and implementation notes

## Baseline MP4 inspection

Reviewed the supplied 21.7-second H.264/AAC file at 30 fps. A 16-frame contact sheet was extracted at evenly spaced timestamps and inspected.

Observed issues:
- The hero stays near the lower third with very similar framing through most of the edit; its motion does not motivate scene changes.
- Several headings and descriptions occupy the same upper region, so the typography competes with the character and with floating labels.
- App cards appear as repeated UI overlays rather than objects with a distinct role in a continuous scene.
- The camera transform changes, but the scene reads as a mostly static poster with a slight tilt/zoom rather than a deliberate spatial path.
- The background has gradient color, but its depth layers do not create enough parallax to support the camera move.
- The MP4 has an AAC track, but codec presence alone does not establish a good mix or synchronized sound design.

## Root causes found in the existing promo composition

src/remotion/AppMPromoFallback.tsx was an isolated fallback composition and was not registered in src/remotion/Root.tsx. Its scene text and card positions were hard-coded as separate opacity windows. The hero mood was selected in coarse time blocks, while the camera transform was a small set of smooth scalar changes. There was no coordinated sound cue map for the APP M scenes.

## Implemented in this branch

- Added and registered AppMCinematicAd as a native Remotion composition: 1080x1920, 30 fps, 660 frames.
- Kept a single continuous CSS-3D world and one frame-derived camera path. The camera uses cubic easing between spatial keyframes; there are no scene cuts.
- Replaced repeated floating app cards with scene-specific spatial actions: a two-robot exchange and energy ball for NEURO DUO, expanding influence rings, and a ten-question bubble row for Who Knows Me.
- Added depth-separated light volumes, floor plane, particle field, and layered parallax elements. All procedural particle positions are deterministic and use index-based formulae; no Math.random or real-time animation is used.
- Added a dedicated audio generator for an original 22-second music bed, ambience, bass impact, whoosh and UI chime WAV cues. Audio cues are placed on scene/action frame boundaries.
- Added a dedicated render/QC script. It checks the composition metadata, exact decoded frame count, H.264/AAC streams, duration, full FFmpeg decode and audio loudness, then exports a contact sheet and JSON report.
- Added a focused GitHub Actions workflow to build, test, render, and upload the MP4 plus visual/QC artifacts.

## Verification status

The supplied baseline MP4 was successfully inspected. Its streams were confirmed as H.264 1080x1920 at 30 fps for 21.7 seconds with AAC audio.

The new Remotion composition and audio generator are committed to the feature branch. The new render has **not yet been executed in this environment**. The GitHub Actions API currently reports no workflow run for the draft PR, so no new MP4, contact sheet, or render-QC report is claimed. TypeScript/build success and final visual quality are therefore still pending CI execution and frame-by-frame review.

## Known limitations

- The new composition uses the accepted SVG robot component in a CSS-3D world. WebGL/Three.js is not used because the previously tested headless Chromium WebGL path failed initialization.
- Narration is not synthesized in this implementation; the mix is music plus original sound effects and ambience.
- The channel handle remains the explicit placeholder @твой_канал.
- Actual mini-app interfaces are not fabricated. The app names and their descriptions are represented with typography and animated scene elements until approved source footage/assets are supplied.
