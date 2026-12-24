# APP M V2 — implementation note

The branch `hero-v2` contains a new SVG robot component and a deterministic CSS-3D fallback composition:
- `src/components/appm/HeroV2.tsx`
- `src/remotion/AppMPromoFallback.tsx`

## Renderer check
Headless Chromium WebGL failed to initialize (ANGLE/SwiftShader: `EGL_NOT_INITIALIZED`). CSS 3D transforms worked and returned `matrix3d(...)`, so the preview used CSS 3D plus inline SVG geometry. It does not use WebGL or Three.js.

## Preview artifact checks
- Output preview: 1080×1920, 30 fps container, 22.0 s, H.264 + AAC.
- 132 deterministic 6 fps samples were blended to 30 fps; this is not 30 unique renders per second.
- Mean spatial brightness standard deviation: 40.55/255.
- Mean adjacent sampled-frame absolute difference: 3.65; maximum: 8.41.
- Far/mid/near layer X offsets at sample frame 90: 3.97 / 8.39 / 15.90 px; plus the floor/contact-shadow layer.
- No black sampled frames (0/132); blackdetect did not report black intervals.
- Music is original generated audio, integrated loudness −30.1 LUFS. No voiceover was rendered.

## Missing inputs / incomplete checks
The repository assets tree did not contain `source.mp4`, `neuro_duo*`, or app screen captures. No interface was invented; only title glass tiles are used. `CHANNEL_HANDLE` remains `@твой_канал`.

The full standalone rendered preview and detailed report are in the delivery archive generated for this conversation. The 8-angle turntable, individual movement test clips, walk cycle, volume-preservation check, foot-contact tolerance check, HDRI/RoomEnvironment, shader DOF/bloom and motion blur remain unverified or unimplemented. The preview is therefore a fallback draft, not a fully passed production stage.

## Git refs
The old mascot branch `feat/appm-mascot-stage-1` was left intact and `hero-v2` was branched from it. The connected GitHub toolset exposes branch and commit writes but no Git tag/ref creation operation; requested tags were not created.
