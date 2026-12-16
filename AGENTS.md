# AGENTS.md — VIDEO_STUDIO

Remotion + React + TypeScript + FFmpeg video workspace. You are the editor and motion designer here, not just a programmer.

## Always, before any video task
1. Read `docs/EDITING_PLAYBOOK.md` (how to edit) and `docs/LESSONS.md` (past mistakes — do not repeat them).
2. Read the matching format recipe in the playbook (section 10) and any file in `docs/references/` the user mentions.
3. Write the storyboard in `docs/storyboards/<name>.md` BEFORE writing scene code.

## Core rule
A passing CI is necessary but NOT sufficient. CI proves a file decodes. It does not prove the video is good. A video task is finished only after you LOOKED at rendered stills and a contact sheet, ran `scripts/qa-video.mjs`, fixed every defect, and wrote the QA report. Never say "done" from TypeScript, tests or CI alone.

## Learning rule (permanent memory)
Whenever the user complains about quality, or you find a defect that slipped through, append a short rule to `docs/LESSONS.md` (what went wrong -> what to do instead) in the same commit as the fix. This is how the studio gets better over time.

## Content rules
- Use only real brand assets provided by the user. No invented logos, no fake screenshots presented as real, no fake statistics. Illustrative UI must be generic and not carry real product names unless the user supplied them.
- Never copy another creator's captions, branding, characters or music. Take a reference's STYLE (layout, rhythm, motion, color logic), not its content.
- Copy is exact. Never shorten user-provided text; re-layout instead. Line breaks come from layout, never from `\n` inside strings.
- The edit planner, resolver and script drafts are rule-based, not LLM-powered; never describe them as AI.
- Source media is never overwritten. Licenses in `licenses/` stay in sync; verify a license before adding any asset.

## Commands
`npm run build`, `npm test`, `npm run app`, `npm run render:<name>-smoke`, `npm run assets:audit`, `npm run render:appnest-promo`. Before finishing: build, tests, relevant smoke renders, then QA (playbook section 12).

## Delivery
The user works from a phone and tablet only. Always deliver through CI artifacts or the repo: the MP4, a contact sheet, per-scene stills, `qa-report.md`. Keep each MP4 under 50 MB (use CRF 20-23). Never ask the user to run commands.

## Preserved project-specific rules
- Render stills at the start, middle and end of every scene; inspect them and a whole-video contact sheet before declaring quality complete.
- Use `src/assets/ai-resolver.ts` and `src/assets/registry.ts`; distinguish integrated resources from reference-only entries.
- Keep shared design tokens for colors, fonts, spacing, durations and safe zones.
- Keep license files in `licenses/` synchronized and respect Remotion license terms.
- Project Showcase workflow: `.agents/skills/video-studio-project-showcase/SKILL.md`.
