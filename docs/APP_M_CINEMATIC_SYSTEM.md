# APP M cinematic production system

This work stays inside the existing VIDEO_STUDIO Remotion pipeline. It does not replace the editor, timeline, renderer, or existing compositions.

## New production path

- Composition: `AppMProductionFilm` (22 s, 1080×1920, 30 fps, 660 frames).
- Motion: `src/remotion/production/cinematic-motion.ts` provides deterministic Hermite camera rails, easing curves, analytic damped spring response, and seeded values. Every animation is a pure function of frame number.
- World: `CinematicWorld.tsx` creates layered gradients, particles, depth-separated light forms, parallax and one continuous camera transform.
- Hero: reuses `HeroV2`; no raster character art or app-interface mockups.
- Sound: `AudioCueTrack.tsx` schedules original generated impacts, whooshes, UI ticks, hero accents and a riser. The composition layers a generated music bed and a low-level ambient bed. Cue volumes have deterministic attack/release envelopes.
- Story: APP M mini-apps are represented only by named glass tiles and the supplied descriptions; no invented UI, reviews, or statistics.

## Build

`npm run render:appm-production`

The build creates a 540×960 preview, a final 1080×1920 H.264/AAC MP4, a 22-frame contact sheet, representative stills and a QA report in `out/appm-production/`.

## Quality gates

- TypeScript build and unit tests for motion primitives.
- ffprobe validation for exact dimensions, 30 fps, 660 decoded frames, AAC 48 kHz stereo and 22-second duration.
- Full FFmpeg decode, full-black segment detection, integrated loudness and true-peak measurement.
- A sampled frame-difference QA pass (5 fps, grayscale 96×170) checks for frozen sampled pairs and excessive frame-difference acceleration. This is a useful regression signal, not a replacement for full-resolution visual review.
- Contact sheet and scene stills are retained for human review.

## Known limits

- The hero is the existing SVG-based HeroV2 fallback, not a real-time WebGL mesh. Headless WebGL/SwiftShader was unavailable in the prior environment check.
- No voice-over is synthesized by default. The render includes original generated music, ambient and SFX; add a licensed/user-provided voice source before enabling voice-over.
- The generated film is a production test composition. Real app screenshots or screen recordings should be used only when supplied and privacy-cleaned.
