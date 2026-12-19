# Влияние — 15s product film

## Brief
- Goal: explain the Telegram mini-app as a practical trainer for recognizing manipulation and responding confidently.
- Audience: Russian-speaking Telegram users.
- Format: 1080×1920, 30 FPS, 450 frames, H.264/AAC.
- Tone: premium Apple-inspired product film — restrained, bright, spacious, precise, tactile. This is a style reference, not a copy of Apple assets or branding.
- One message: распознавай манипуляции и тренируй уверенный ответ.
- CTA: открой мини-апп в Telegram — @app_1m.
- Visual system: warm-white / pale-stone studio background, subtle paper grain, large black typography, one accent (electric blue-violet), readable product UI cards with interface text 40px+, strong depth from shadows and perspective. No abstract 3D characters or decorative floating geometry.

## Storyboard
| Time | Frames | Copy / VO | Hero visual | Motion / transition | Audio |
|---|---:|---|---|---|---|
| 0.0–2.5s | 0–75 | «Тебя торопят?» | Oversized question; one pressure-message UI card slides into focus with a visible urgency treatment. | Hard visual hook, card lands with spring; text reveals word-by-word. | Opening impact, typing ticks on word reveal, restrained music pulse. |
| 2.5–5.5s | 75–165 | «Давят на чувство вины?» | Large chat card with an illustrative manipulative message and highlighted guilt phrase. | Card rotates slightly into front view; highlighted phrase is underlined by a moving accent stroke. | Keyboard / click ticks synced to phrase; short whoosh on transition. |
| 5.5–8.5s | 165–255 | «Заставляют сомневаться?» | Three stacked practice-choice cards; one response is selected and resolves into a confident answer. | Cards fan in with stagger, selection snaps into place; perspective slide transition. | Tap / selection click and a soft confirmation impact. |
| 8.5–11.0s | 255–330 | «Замечай манипуляции.» | Large tactics card: «Давление», «Вина», «Обесценивание» with one active tag and concise explanatory line. | Camera push, active tag lights up; cross-blur / light sweep into next. | Short rising texture and clean UI ticks. |
| 11.0–13.0s | 330–390 | «Тренируйся. Отвечай.» | Two product cards: «Тренировка» and «Дуэль с другом»; one large action button. | Cards move from offset to aligned; button press with spring. | Two tactile clicks, low impact on settle. |
| 13.0–15.0s | 390–450 | «Влияние!» + «Открой мини-апп в Telegram» + «@app_1m» | Clean typographic end card with product name and CTA; no invented logo. | Quiet premium reveal; final frame holds readable for at least 1.5s. | Short riser resolves into soft impact; music ends cleanly. |

## Timing and sound
- Retain existing timing: 75 / 90 / 90 / 75 / 60 / 60 frames.
- Music remains the repository's verified CC0 battle-loop, mixed below narration.
- Keep CC0 impact / whoosh / typing / click cues; align text cues to the corresponding word and card actions. Avoid meme-like or oversized effects.
- Target integrated loudness: -14 LUFS; true peak <= -1 dBTP.
- Narration and on-screen copy must match exactly. The fifth line is «Тренируйся. Отвечай.» (fix the previous TTS-script mismatch).

## Quality gates
- No fake product screenshots: all UI cards are explicitly illustrative.
- Headline at least 84–96px; interface text at least 40px; safe margins >=90px.
- Every scene has a distinct large interface object and clear hierarchy.
- Background stays open and bright; avoid the previous dark abstract 3D-object treatment.
- Render start/middle/end stills for each scene and inspect a contact sheet. Run FFprobe, full FFmpeg decode, loudness and freeze/black-frame checks.
