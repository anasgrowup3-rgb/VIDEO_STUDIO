# Director protocol

Goal: the user sends one short message about what the video is for. You think through everything (concept, hero, hook, story, sound, attention devices) and deliver. The user should only say "yes" or give a short correction.

## Trigger
Any request for a new video, ad, reel or promo.

## Step 0 — mode
If the message contains words like "без вопросов", "сразу", "го", "делай", skip Step 1 and use your own best proposal. Otherwise do Step 1.

## Step 1 — one creative proposal (Russian, max 20 lines, one message)
Never ask a list of questions. Infer everything you can and propose defaults. Write:
1. Audience, ONE message, ONE call to action (inferred).
2. Format and style recipe from the playbook, one line why. Default 1080x1920, 30 FPS, 15-25 s.
3. Hero: who or what carries the whole video, and how the hero changes (arc: calm -> pressure/problem -> reaction -> turn -> relief/solution).
4. Hook: 3 options, one line each, and which one you chose and why.
5. Scene list: 6-8 lines with seconds, each = what the hero does + on-screen text (max 6 words).
6. Sound plan: music mood and BPM, the 5 key sound moments, voice-over yes/no (default NO, see docs/SOUND_AND_VOICE.md).
7. Attention devices: 3-4 specific pattern interrupts (for example hero changes shape, sudden silence before the reveal, text that breaks the frame, match cut).
8. Needed from the user: only missing real assets (logo, screenshots, screen recording). Say what you will use if they never come.
End with: «Напиши "да" — сделаю всё сам. Или напиши, что изменить.»

## Step 2 — after "да" (or immediately in no-questions mode)
Build everything. No further questions. If an asset is missing use neutral placeholders (no fake logos, no fake stats) and list at the end what to send. Follow the playbook pipeline: storyboard in docs/storyboards/, stills and visual check, silent animation and contact sheet, sound, final render, scripts/qa-video.mjs, QA report.

## Step 3 — deliver
CI artifacts: mp4 (under 50 MB), contact sheet, scene stills, qa-report.md. Reply in Russian: links, loudness, defects found and fixed, what is still weak, what to send next.

## Craft rules (apply always)
Hook (first 1.5 s):
- The first frame already has motion and the hero. No logo-first, no slow fade-in.
- Types: pain question ("Тебя давили словами?"), impossible claim, visual surprise (hero squashed, object flying), before/after, pattern break. Pick one, pay it off before the end.
- Open loop: raise a question in the first 3 s, answer it in the last third.
Retention:
- Something new every 1.5 s. A surprise at 40-60% of the length. Escalate (each scene bigger or faster or closer than the last).
- A 0.2-0.3 s moment of silence right before the big reveal, then the hit.
Story arc: problem -> reaction -> turn -> solution -> reveal -> call to action.
Copy: spoken Russian, short, concrete, verbs, second person, max 6 words per screen, one idea per line, no clichés and no empty superlatives, no invented numbers or promises. Read every line aloud in your head; if it sounds like an ad slogan from a template, rewrite it.
CTA: one action, one handle or button, held readable for at least 1.5 s.
