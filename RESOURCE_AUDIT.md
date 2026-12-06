# Resource audit

Updated: 2026-12-06

## Status vocabulary
- DISCOVERED — source identified, no file acquired.
- DOWNLOADED — exact asset/source retrieved and pinned.
- LICENSE_VERIFIED — applicable license/terms checked for the specific asset.
- INTEGRATED — reachable from a real application workflow.
- RENDER_TESTED — actual render smoke test passed.
- VERIFIED — render plus provenance, license and output validation recorded.

A resource must retain all achieved milestones, not jump directly from a catalog listing to VERIFIED.

## Current local registry (src/assets/registry.ts)
Parsed from the current 111 registry entries:
- bundled: 3
- integrated-code: 94
- generated: 5
- reference-only: 9
- Total: 111 registry entries.

These source-level labels are not the new six-stage statuses. They do not prove every entry has a dedicated export test. CI #413 passed its audio, fonts, 3D, transition, 50-template, template-apply and Opus smoke checks.

## Existing catalog inventory (README / pinned source manifests)
- Local searchable registry: 307 claimed resources (README; reconcile with 111 registry records plus generated/vendor subcatalogs).
- Executable local assets/components: README claims 298; 9 reference-only entries.
- Local executable templates: 58.
- Remotion transition presentations: 20.
- Text effects: 14.
- Font entries: 9 across Inter, Roboto Mono, Montserrat, Space Grotesk and Roboto.
- CC0 SFX: 103.
- CC0 music loops and short jingles: 87 (2 loops + 85 short cues).
- Editing recipes: 20.
- Pinned Opus Motion catalog: 617 motions, 148 styles, 97 transitions, 33 recipes; counts read from the pinned package at runtime. These are catalog counts, not all render-verified effects.

## Resource decisions
- Keep the existing RenderComp, Curvable, Kenney, CC0 audio and Opus Motion integrations. Preserve pinned revisions and license notices.
- Keep official Remotion resources and Poly Haven as references until individual assets are imported and tested.
- Motion Primitives is an MIT React/Tailwind UI kit; it is not a Remotion video-effect library. Do not count UI-only components as video assets.
- OriginKit lists animated website components; its MCP source retrieval requires an API key and individual component redistribution terms must be checked. Catalog presence is DISCOVERED only.
- Do not bulk-download music or effects with unclear commercial terms.
