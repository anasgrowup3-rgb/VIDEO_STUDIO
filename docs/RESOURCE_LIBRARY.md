# Executable resource library

VIDEO_STUDIO combines locally integrated resources with a pinned upstream motion catalog. Resource status is explicit: a URL-only entry is not treated as a downloaded asset.

## Opus Motion Library

- Source: https://github.com/GovinduSasanka/opus-motion-library
- Pinned revision: `7bde15aa904671fb0a1a06c2d88e7012dbab2069`
- Code license: MIT; notice: `licenses/OPUS_MOTION_LIBRARY_MIT.txt`
- Delivery: pinned GitHub dependency in `package.json`; `npm install` fetches the package source and catalog.
- Runtime: `src/assets/opus-motion.ts` invokes the upstream suggester, reads exact catalog metadata and renders selected motions through the upstream Remotion CLI.
- API: `GET /api/resources/opus?query=...`; render requests can pass `opusMotionId`, `opusMotionProps`, `opusMotionMode`, and `opusMotionStyle`.
- Overlay mode is allowed only when the upstream catalog declares `overlayProps`; the CLI renders VP9 WebM with alpha. Other motions must be selected as full-frame scenes.
- Exact motion, style, transition and recipe counts are read from the pinned package's JSON catalogs at runtime. They are not hardcoded.

## Existing local resources

- Remotion transitions: 20 imported presentations from `@remotion/transitions`, aligned to Remotion 4.0.548. Remotion's separate licensing terms still apply.
- Fonts: 9 catalogued font variants across Inter, Roboto Mono, Montserrat, Space Grotesk and Roboto. Font packages identify SIL Open Font License 1.1.
- Audio: 103 CC0 sound effects, 2 CC0 music beds and 85 Kenney CC0 jingles. `scripts/verify-audio-assets.mjs` validates manifest counts, SHA-256 where supplied, file size and ffprobe duration.
- Local Remotion compositions, RenderComp components and Curvable components are tracked in the project and/or pinned submodules. Each has its own source/license entry in `src/assets/registry.ts`.

## Verification

- `npm run build`: TypeScript check.
- `npm test`: unit and integration tests.
- `npm run render:opus-smoke`: renders an actual Opus Motion transparent effect and validates the output with ffprobe.
- CI additionally runs the editor, font, 3D, audio, transition and template render smoke tests.

Do not label an upstream reference-only entry as integrated. Do not redistribute demo music or third-party assets unless their individual licenses explicitly allow it. Remotion is source-available and has separate company licensing requirements: https://www.remotion.dev/license.
