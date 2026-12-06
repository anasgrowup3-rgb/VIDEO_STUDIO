# Resource audit

Updated: 2026-12-06

## Runtime inventory — CI #423
The `npm run assets:audit` command imports the pinned runtime catalogs and reports:

| Local category | Count |
|---|---:|
| Templates | 65 |
| Transitions | 20 |
| Text effects | 14 |
| Fonts | 9 |
| Audio | 196 |
| 3D | 3 |
| **Local total** | **307** |

Local source/status breakdown:
- Direct registry entries: 110
- Font catalog entries: 9
- CC0 audio entries: 103
- Kenney jingles: 85
- bundled: 199
- generated: 5
- integrated-code: 94
- reference-only: 9
- pending-verification: 0
- Missing required catalog fields: 0
- Estimated missing required fields on direct entries: 0
- Duplicate IDs: 0

Pinned Opus Motion Library (MIT, commit `7bde15aa904671fb0a1a06c2d88e7012dbab2069`):
- 617 motions
- 148 styles
- 97 transitions
- 33 recipes
- **895 total**

**Searchable inventory: 1,202 entries** before conceptual deduplication.

## Verification status
The current legacy labels are not the requested six-stage vocabulary. They must not be interpreted as proof that all resources are licensed, integrated or render-tested. Per-resource normalization remains pending:
- DISCOVERED
- DOWNLOADED
- LICENSE_VERIFIED
- INTEGRATED
- RENDER_TESTED
- VERIFIED

CI #423 passed the broad smoke suites for fonts, audio, 3D, transitions, 50 upstream templates, template application, Opus Motion and Project Showcase screenshot/audio render. These tests cover representative paths, not every item in all 1,202 catalog records.

## Resource decisions
- Retain existing RenderComp, Curvable, Kenney, CC0 audio and Opus Motion integrations; keep pinned revisions and notices.
- Remotion Resources and Awesome Remotion are discovery indexes; individual package/template licenses vary.
- Motion Primitives is an MIT React/Motion/Tailwind UI kit, not a Remotion effects pack.
- BRAG repository code is MIT, but bundled media has separate attribution/terms. Its project-showcase workflow is adapted without copying bundled music/SFX.
- OriginKit component retrieval requires an API key; per-component terms and redistribution restrictions must be reviewed before copying source.
- Poly Haven assets are CC0, but the API requires a unique User-Agent and visible Powered by Poly Haven credit.
- No bulk import of assets with unclear commercial terms.
