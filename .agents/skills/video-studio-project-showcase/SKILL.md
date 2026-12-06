---
name: video-studio-project-showcase
description: Research a public website or GitHub repository and produce a rights-aware promotional video using VIDEO_STUDIO's Project Showcase workflow.
---

# VIDEO_STUDIO Project Showcase

Use this skill only for the separate **Project Showcase** workflow. Do not edit or overwrite the user's original footage or merge this workflow into the Video Editor timeline.

## Research
1. Accept a public HTTPS website URL or a public GitHub repository URL.
2. Use the app's `/api/showcase/research` endpoint where available. For GitHub, use public repository metadata and README headings/features. For websites, use public metadata and visible headings only.
3. Treat extracted statements as unverified. Never invent customers, revenue, performance, security certifications, integrations, user counts or product capabilities.
4. Ask the user to verify claims before publication. If the app's draft is marked `metadata-and-rules-based`, do not describe it as LLM-generated.

## Story structure
Create a 15–45 second promo with:
- Hook: project name and one-line promise.
- Promise: the problem and audience.
- Proof: up to three real features supported by the source.
- Close: clear CTA and canonical project URL.

Keep narration concise and match the selected platform/aspect ratio. Preserve the editable story beats so the user can correct them before rendering.

## Visuals and licensing
- Prefer screenshots uploaded by the user or assets with explicit licenses.
- Do not scrape private pages, bypass access controls, or download copyrighted media without permission.
- Do not bundle BRAG's sample music or sound effects into the product. The upstream BRAG repository is MIT, but bundled music/sound assets carry separate attribution/license requirements.
- Do not copy OriginKit component source into the product unless its individual component terms permit the intended redistribution. OriginKit's source retrieval requires its own API key.
- Use the Remotion ProjectShowcase composition and locally stored, validated screenshot/audio paths. Do not embed arbitrary remote URLs as render-time media.
- Keep attribution and source provenance in the project metadata.

## Rendering and acceptance
1. Review project name, tagline, description, features, source URL and music choice.
2. Render with the dedicated `ProjectShowcase` composition.
3. Validate the MP4 with ffprobe: codec/container, dimensions, duration and audio stream when selected.
4. Preserve the research notes and editable script in the saved project.
5. Report limitations honestly; a successful render does not prove the project claims or third-party asset rights.
