# VIDEO_STUDIO

AI-assisted video editing workspace built on TypeScript, React, Remotion and FFmpeg.

## Current resource library

The resource registry distinguishes usable assets from external references. Search and selection live in `src/assets/registry.ts` and `src/assets/ai-resolver.ts`.

| Resource | Current implementation |
|---|---|
| Fonts | Inter 400/600/700 and Roboto Mono 400/700 bundled as Fontsource dependencies; SIL OFL 1.1 license texts are in `licenses/`. |
| Transitions | Remotion TransitionSeries: fade, slide, wipe, flip. |
| Typography | Kinetic title, word reveal, caption pop, animated lower third. |
| Spatial motion | CSS 3D perspective/parallax glass card. |
| Audio | Five original generated WAV assets: click, pop, impact, whoosh, ambient pulse. |
| Third-party template | MIT-licensed vertical QuoteShorts template adapted from developk/remotion-quote-shorts; original license retained in `licenses/REMOTION_QUOTE_SHORTS_MIT.txt`. |
| External catalogs | Remotion resource index, Poly Haven CC0 assets, and Kenney CC0 audio packs are reference-only until their individual files are downloaded and checked. |

The AI resolver returns executable resources only; reference-only resources are never represented as ready-to-use assets.

## Remotion compositions

- `Main`
- `KineticTitle`
- `WordReveal`
- `CaptionPop`
- `TransitionDemo`
- `ParallaxCard`
- `LowerThird`
- `AudioSfxShowcase`
- `QuoteShorts` (vertical 1080×1920)

## Setup

- Node.js 22+
- FFmpeg and ffprobe on PATH for media analysis and final exports.

```bash
npm install
npm run assets:generate-audio
npm run dev
```

## Commands

- `npm run build` — strict TypeScript check
- `npm test` — unit tests
- `npm run assets:generate-audio` — generate original WAV resources in `public/assets/audio`
- `npm run render:smoke` — render a short real Remotion composition
- `npm run render:audio-smoke` — render the audio resource composition (run asset generation first)
- `npm run render` — render the Main composition to `out/video.mp4`

## CI

GitHub Actions runs install, TypeScript, tests, an actual Remotion render, generated audio creation, and an audio render. A green CI run is the verification gate; a successful TypeScript check alone is not proof of a working render.

## Licensing

- Inter and Roboto Mono: SIL Open Font License 1.1; see `licenses/INTER-OFL.txt` and `licenses/ROBOTO-MONO-OFL.txt`.
- QuoteShorts template: MIT; attribution and full license retained in `licenses/REMOTION_QUOTE_SHORTS_MIT.txt`.
- Remotion packages: comply with Remotion's current Free License eligibility or Company License terms. See https://www.remotion.dev/pricing.
- Generated audio: original project-generated assets, not downloaded third-party recordings.
- External asset sources: each pack's own license governs; references are not downloaded or integrated assets.

## Current limitations

This is a functioning resource and composition foundation, not yet a complete nonlinear editor. Full editor UI/timeline, media upload and project persistence, speech transcription, AI shot selection, full FFmpeg render orchestration, and downloaded third-party audio/3D model packs remain to be implemented and verified. Source media is not overwritten.
