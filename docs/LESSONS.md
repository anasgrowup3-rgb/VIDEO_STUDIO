# Lessons learned (append new rules; never delete)

Format: date | what went wrong -> what to do instead.

- 2026-12 | Visible `\n` characters in on-screen text -> never put `\n` in strings; use line arrays or CSS wrapping; check stills.
- 2026-12 | Text clipped at the right edge ("СОБСТВЕННЫЕ\nПРОЕКТ…") -> measure text, shrink to min 72 px, margins >= 90 px.
- 2026-12 | Lower third of the frame empty in every scene -> hero card centered ~y 1000 plus a persistent bottom bar at y 1340..1470.
- 2026-12 | Whole video looked like a template (Inter, navy + neon, plain fade, text only) -> follow playbook sections 5-7; one hero visual per scene; different palette per scene; cross-blur transitions.
- 2026-12 | Audio measured -29 LUFS (far too quiet) because only CI "loudness present" was checked -> two-pass loudnorm to -14 LUFS / -1 dBTP and report the numbers.
- 2026-12 | "CI green" was treated as the quality gate -> CI only proves decode; always view stills and the contact sheet.
- 2026-12 | Two neighboring scenes nearly identical (long static hold) -> something must change every 1.5-2 s.
- 2026-12 | Abstract 3D props looked impressive in isolation but did not explain the mini-app -> use large, readable, product-relevant interface cards as the hero visual; add 3D only when it clarifies the feature.
- 2026-12 | Voice-over line differed from on-screen copy -> keep one canonical script and verify every scene caption against the generated narration before rendering.
