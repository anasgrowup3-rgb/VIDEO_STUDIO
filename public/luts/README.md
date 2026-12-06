# VIDEO_STUDIO bundled LUTs

These three small 3D .cube LUTs are original color transforms authored for this project and dedicated to the public domain under CC0 1.0. They are not copied from third-party packs.

- `cinematic-neutral.cube`: restrained saturation, gentle contrast and lifted shadows.
- `warm-film.cube`: warm highlight bias with slightly reduced blue response.
- `teal-orange.cube`: restrained cool shadow / warm highlight separation.

The editor applies a selected LUT with FFmpeg's `lut3d` filter after the Remotion MP4 render. The live Remotion preview is intentionally labelled ungraded; the LUT is visible in the exported file. Audio is stream-copied through the grading pass.

The LUTs are 9×9×9 and are intended as practical starting looks, not camera-specific technical transforms. Adjust exposure and white balance before applying a creative look.
