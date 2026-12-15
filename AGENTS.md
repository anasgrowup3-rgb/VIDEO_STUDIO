# AGENTS.md — VIDEO_STUDIO

Remotion + React + TypeScript + FFmpeg video workspace. Read this file fully before any task that produces or changes a video, scene, template or export.

## Core rule

**A passing CI is necessary but NOT sufficient.** CI proves a file decodes, has the right length and loudness. It does not prove the video looks good. A video task is done only after you have LOOKED at rendered frames (see "Visual QA loop") and written the QA report.

Never report "done" based on TypeScript, unit tests or CI alone.

## Workflow for every video

1. **Brief** — write down: goal, audience, format (default vertical 1080×1920, 30 FPS), duration, tone, one-sentence message, call to action.
2. **Storyboard first, code second.** Create `docs/storyboards/<video-name>.md` BEFORE touching scene code. One block per scene:
   - time range and duration
   - on-screen text (exact copy, no truncation)
   - main visual (what is on screen besides text)
   - motion (what moves, how, easing)
   - transition into the next scene
   - resource IDs from `src/assets/registry.ts` (template, text effect, transition, font, sound)
   - audio (voice line, music, SFX)
3. **Pick resources** with `src/assets/ai-resolver.ts` / `src/assets/registry.ts`. Prefer integrated resources (templates, 20 transitions, text effects, Opus Motion, Onda effects, LUTs). Do not use reference-only entries as if they were integrated.
4. **Build** scenes from the storyboard. Keep scene code thin; put colors, fonts, spacing, durations and safe zones in one shared design-tokens file, not inline in each scene.
5. **Run the Visual QA loop** below until every check passes.
6. **Write the QA report** and only then say the work is finished.

## Visual QA loop (mandatory)

After every meaningful change to a scene:

1. Render stills at the start, middle and end of EVERY scene (`npx remotion still ...`), plus a contact sheet of the whole video (for example `ffmpeg -i out.mp4 -vf "fps=1/2,scale=360:-1,tile=5x4" sheet.jpg`).
2. Open and actually look at the images. Check every item:

**Composition (vertical 1080×1920)**
- [ ] Safe zones respected: side margins ≥ 90 px, nothing important in the top 220 px or bottom 420 px (app UI covers them).
- [ ] The main element sits around 40–55% of frame height. The lower half is never left empty.
- [ ] Visual balance: text plus at least one non-text element (product UI, icons, cards, shapes, footage, particles) in every scene.
- [ ] Clear hierarchy: one dominant element per scene, size ratio headline : secondary ≥ 1.6.

**Text**
- [ ] No clipped, overflowing or overlapping text; every word complete (check line ends, especially Cyrillic).
- [ ] Headline ≥ 96 px, supporting text ≥ 56 px. Tiny HUD or decorative labels (< 40 px) may never carry information.
- [ ] Contrast is readable on the actual background, including during animation.
- [ ] Max 2 accent colors, defined in the tokens file, used consistently.

**Rhythm**
- [ ] No scene is nearly identical to the previous one. Something visibly changes at least every 1.5–2 s.
- [ ] No scene is longer than 3 s without motion.
- [ ] Transitions are chosen deliberately from the 20 TransitionSeries presentations, not always plain fade.

**Technical**
- [ ] 1080×1920, 30 FPS, H.264/AAC, exact target duration (ffprobe).
- [ ] Audio: voice is audible over music, no clipping.

3. Fix every failed item, re-render, look again. Repeat.
4. Do not ask the user to find visual defects you could have found yourself.

## QA report (required at the end)

Reply with: which frames/scenes you inspected, a list of defects found, what you fixed, and anything still weak. Be honest: if something is mediocre, say so.

## Content rules

- Use only real brand assets provided in the repo or by the user. If a logo or screenshots are missing, ask for them or use a typographic wordmark and say so. Never invent a logo, never fake UI as a real screenshot.
- Promotional claims must come from the brief or supplied material. The edit planner, resource resolver and Showcase script drafts are rule-based, not LLM-powered: never describe them as AI-powered.
- Copy is exactly as in the storyboard. Do not shorten or alter user-provided text to make it fit; resize or re-layout instead.
- Source media is never overwritten.

## Commands

- `npm run build` — strict TypeScript check
- `npm test` — unit tests
- `npm run app` — editor UI (5173) + API (3001)
- `npm run render:appnest-promo` — AppNest 30 s promo (needs CC0 audio assets copied first)
- `npm run render:<name>-smoke` — real render checks; run the ones relevant to what you changed
- `npm run assets:audit` — resource inventory and metadata gaps

Before finishing: `npm run build`, `npm test`, relevant smoke renders, then the Visual QA loop.

## Licensing

Keep license files in `licenses/` in sync. New third-party asset → verify license first, record source and license, add notice. Respect Remotion's license terms.

## Related

- Project Showcase workflow: `.agents/skills/video-studio-project-showcase/SKILL.md`
