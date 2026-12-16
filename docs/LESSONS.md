# Lessons learned (append new rules; never delete)

Format: date | what went wrong -> what to do instead.

- 2026-12 | Visible `\n` characters in on-screen text -> never put `\n` in strings; use line arrays or CSS wrapping; check stills.
- 2026-12 | Text clipped at the right edge ("СОБСТВЕННЫЕ\nПРОЕКТ…") -> measure text, shrink to min 72 px, margins >= 90 px.
- 2026-12 | Lower third of the frame empty in every scene -> hero card centered ~y 1000 plus a persistent bottom bar at y 1340..1470.
- 2026-12 | Whole video looked like a template (Inter, navy + neon, plain fade, text only) -> follow playbook sections 5-7; one hero visual per scene; different palette per scene; cross-blur transitions.
- 2026-12 | Audio measured -29 LUFS (far too quiet) because only CI "loudness present" was checked -> two-pass loudnorm to -14 LUFS / -1 dBTP and report the numbers.
- 2026-12 | "CI green" was treated as the quality gate -> CI only proves decode; always view stills and the contact sheet.
- 2026-12 | Two neighboring scenes nearly identical (long static hold) -> something must change every 1.5-2 s.
- 2026-12 | Scene-local card entrance used the composition-global frame and skipped later scene entrances -> pass each scene's local frame into spring-driven components; verify all seven scene starts.

- 2026-12 | Glass UI cards used tiny 22–28px labels, thin generic glyphs and repeated blur exits -> keep every informational card label >=40px, use recognizable Phosphor duotone glyphs at 96px+, and design a distinct transition language rather than reusing one blur.
- 2026-12 | A UI card was mistaken for a 3D hero -> every scene needs a real deterministic Three.js object with MeshPhysicalMaterial, three-point lighting, ground contact shadow and a four-angle turntable check before animation; if it reads flat, simplify and record the fallback.
- 2026-12 | Audio was checked only for overall loudness while individual visual events were silent -> maintain a frame-indexed cue sheet; every caption word and hero entrance gets a quiet transient, toggles get clicks, transitions get whooshes/impacts, then remeasure the final mix.

- 2026-12 | A full 3D floor plane projected as a black slab across the glass card and hid UI copy -> do not use a camera-facing floor plane for small hero inserts; use a compact soft contact ellipse and keep the 3D insert above the card's text region.
- 2026-12 | A long Cyrillic word clipped in a narrow side-caption column -> test the longest word in the actual font; widen the side column or move the complete line to a centered two-line layout, never crop it.

- 2026-12 | A generic blur/fade transition vocabulary made all cuts feel interchangeable -> assign a named transition motif per cut (flip, fly-through, light sweep, match-cut, flash zoom, radial iris) and inspect all transition frames in a contact sheet.
- 2026-12 | Word ticks were mixed too hot relative to the music bed -> synthesize caption ticks at approximately -18 dBFS and keep hero pops, switch clicks and transition impacts separately gain-staged before final loudnorm.
- 2026-12 | A large floor-disc shadow read as a black slab behind a small 3D insert -> use a compact, low-opacity contact ellipse only; keep the 3D silhouette readable against the gradient environment.

- 2026-12 | A fly-through transition expanded a near-black next-scene background to full frame and blackdetect flagged it as a blackout -> carry a bright center highlight/accent through the zoom and inspect peak frames, not only scene stills.
- 2026-12 | A toggle hero built from a square app tile read as a button rather than a switch -> use a wide extruded rounded capsule with a separate glossy knob for a clear 3D toggle silhouette.

- 2026-12 | FFmpeg blackdetect at pix_th=0.10 misclassified legitimate near-black cinematic purple backgrounds as full black frames -> use pix_th=0.02 for actual near-zero black detection and still inspect flagged frames manually; do not brighten the grade just to satisfy an overly sensitive detector.
- 2026-12 | A contact sheet passed CI while full-screen transition overlays, oversized 3D spheres and clipped turntable props visibly damaged the promo -> inspect the final MP4 and every transition frame by eye; keep geometry inside a measured camera-safe volume and never use opaque transition overlays.
- 2026-12 | Repeated glass panels made a short promo feel like a product dashboard instead of a creator-grade edit -> use one continuous cinematic environment, open-space kinetic typography and 3D forms that support rather than compete with the copy.
- 2026-12 | Overlapping SFX events overwrote each other's PCM samples -> sum events in a floating-point mix buffer, apply a soft limiter, then run two-pass loudness normalization.
- 2026-12 | A torus gauge was rotated edge-on, so a volumetric dial read as a flat ellipse -> verify the camera-facing plane orientation in the actual composition and the four-angle turntable.
- 2026-12 | Crossfading two centered captions caused doubled, ghosted words at scene boundaries -> move outgoing copy up and incoming copy from below during a short 12-frame overlap; inspect every boundary at 3-frame intervals.
- 2026-12 | Static hero props made otherwise clean cuts feel like still slides -> add a restrained shared directional travel move to the 3D subject so adjacent scenes can match-move rather than rely on full-frame overlays.
