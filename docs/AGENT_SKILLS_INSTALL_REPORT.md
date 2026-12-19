# Codex Agent Skills — install report

Date: 2026-12-19  
Target: `anasgrowup3-rgb/VIDEO_STUDIO`, branch `main`  
Install location: project-local `.agents/skills/`  
Method: reviewed upstream `SKILL.md` files and required local companion files, then copied the reviewed text into the repository. No source code outside this repository was changed. No third-party install scripts were executed.

## Installed (72 skill directories)

### Matt Pocock — MIT
- `grill-me` and its required companion `grilling`
- `tdd` (includes `mocking.md` and `tests.md`)
- `diagnosing-bugs` (includes reviewed `hitl-loop.template.sh`)
- `setup-matt-pocock-skills` (includes domain and issue-tracker references)

### obra/superpowers — MIT
- `verification-before-completion`
- `systematic-debugging` (includes the reviewed reference notes and `find-polluter.sh`)
- `brainstorming` was not installed; its optional local companion server includes start/stop and cleanup scripts that were not included in this safety-reviewed subset.

### anthropics/skills — Apache-2.0
- `frontend-design` (the upstream skill license text is included beside the skill)

### CloudAI-X/threejs-skills — MIT
All 13 skills:
- `threejs-animation`
- `threejs-asset-pipeline`
- `threejs-fundamentals`
- `threejs-geometry`
- `threejs-interaction`
- `threejs-lighting`
- `threejs-loaders`
- `threejs-materials`
- `threejs-performance`
- `threejs-postprocessing`
- `threejs-react-three-fiber`
- `threejs-shaders`
- `threejs-textures`

### MengTo/Skills — MIT
- `mengto-landing-page`
- `mengto-threejs`
- `mengto-gsap`
- `build-mobile-threejs-games`

### EL4CTEO/blender-skills — MIT
21 standalone skills:
- `blender-animation`
- `blender-asset-qa`
- `blender-camera-framing`
- `blender-character-rigging`
- `blender-clothing`
- `blender-compositing`
- `blender-environment-kits`
- `blender-facial-shapekeys`
- `blender-game-optimization`
- `blender-gaussian-splats`
- `blender-hair-grooming`
- `blender-hardsurface-modeling`
- `blender-lighting-lookdev`
- `blender-pipeline-automation`
- `blender-rendering`
- `blender-retopology-uv`
- `blender-scene-setup`
- `blender-simulation`
- `blender-stylized-npr`
- `blender-texture-baking`
- `blender-video-editing`

Seven Blender skills were omitted because they depend on additional reference files, templates or scripts not included in this reviewed subset: `blender-addon-development`, `blender-core`, `blender-export-pipelines`, `blender-geometry-nodes`, `blender-pbr-materials`, `blender-sculpting`, `blender-weather-fx`.

### greensock/gsap-skills — MIT
All 8 skills:
- `gsap-core`
- `gsap-frameworks`
- `gsap-performance`
- `gsap-plugins`
- `gsap-react`
- `gsap-scrolltrigger`
- `gsap-timeline`
- `gsap-utils`

### charlie947/motion-graphics-skills — MIT
All 15 standalone skills:
- `animated-chart`
- `apple-launch-film`
- `brand-intake`
- `launch-video`
- `loop-cover`
- `milestone-reveal`
- `model-showdown`
- `motion-brief-writer`
- `motion-effects`
- `motion-prompt-writer`
- `newsletter-promo`
- `reel-export`
- `reference-to-motion`
- `title-sequence-3d`
- `vox-explainer`

### Video and 3D verification — MIT
- `video-perception` from `jordanrendric/claude-video-vision` (skill instructions only; its separate MCP server and API-key-dependent tooling were not installed)
- `sceneproof` from `ReyJ94/SceneProof` (includes `references/long-captures.md`)
- `threejs-testing` from `cesartevisual/threejs-skills`

Upstream license texts are retained under `.agents/skills/_licenses/` for MIT sources.

## Skipped / unavailable

| Requested source or skill | Result | Reason |
|---|---|---|
| OpenAI `develop-web-game`, `frontend-skill` | Skipped | The official `openai/skills` repository does not contain these requested skill IDs. |
| `EnzeD/r3f-skills` | Skipped | No LICENSE/COPYING file or declared repository license was present. |
| `remotion-dev/skills` | Skipped | No LICENSE/COPYING file or declared repository license was present. |
| `rithprohos/telegram-mini-app-skills` / `skills-ws` | Skipped | The repository has no license file; npm package installation cannot be run from this GitHub-only environment. |
| `Leonxlnx/taste-skill` / `design-taste-frontend` | Skipped | The full skill depends on a large set of scripts, tools, assets and reference files; the complete bundle was not safety-audited, so no incomplete copy was added. |
| Six `iart-ai/*-skills` packages | Skipped | The packages include shared scripts and reference bundles that require a full file-by-file audit before copying. |
| `heygen-com/hyperframes` | Skipped | The skill depends on CLI/plugin scripts and local references; the complete runtime bundle was not audited. |
| `linegel/threejs-complete-set-of-skill` / `threejs-visual-validation` | Skipped | The skill depends on scripts and references not included in this reviewed subset. |
| `vimoxshah/skills` / `visual-verify` | Skipped | Its eight helper scripts were not fully audited. |
| `arla6ka/skills` / `make-motion` | Skipped | No accessible `SKILL.md` was found in the repository tree. |
| `ahujasid/blender-mcp` | Skipped | The requested repository was not accessible through the connected GitHub source. |
| `brainstorming` from `obra/superpowers` | Skipped | Its companion local browser/server scripts were not copied; the skill would be incomplete without them. |

## Verification and limits
- Each installed skill directory has a `SKILL.md`; companion files were added where the selected skill explicitly required them.
- The imported source licenses are retained in `.agents/skills/_licenses/`.
- Existing `video-studio-project-showcase` skill was preserved.
- `AGENTS.md` was aligned with the actually installed skill names and clearly marks unavailable skills.
- Repository files and the final Git tree can be verified through GitHub. This environment cannot launch the user's local Codex runtime, run npm installation, or prove that the Android/browser Codex UI has reloaded the project skills. No runtime claim is made.
