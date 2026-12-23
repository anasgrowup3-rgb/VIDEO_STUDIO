# APP M — 22s Telegram Mini Apps / continuous 3D world

## Locked brief
- 1080×1920, 9:16, 30 fps, 660 frames / 22.00 s.
- Existing repository: anasgrowup3-rgb/VIDEO_STUDIO; branch: feat/vliyanie-appm-director-story-v1.
- Channel facts: AI, neural networks, technology, apps and experiments. Slogan: “Открой больше возможностей!”.
- Three Mini Apps: NEURO DUO; “Влияние”; Who Knows Me. No invented features or fake screenshots.
- Channel handle: @app_1m (existing repo value).

## Core visual idea
One small glossy APP M orb with glowing eyes guides the camera through a single continuous world. The camera follows one Catmull-Rom spline for all 660 frames. The world is built from a volumetric gradient/noise sky shader, luminous 3D forms, seeded particles, glass app tiles and typography planes at multiple depths. The palette is violet, mint and soft white. No flat colour-changing backgrounds, no slide sequence and no hard scene cuts.

## Timeline
| Time | World action | On-screen text / app |
|---|---|---|
| 0–3s | The orb leads a slow dive between floating glass tiles; huge dimensional typography passes close to camera. | “Хватит просто читать про технологии” |
| 3–7s | The orb stretches, splits into two companions and passes a glowing challenge orb back and forth. | NEURO DUO / “Испытания с друзьями” |
| 7–11s | The companions merge; the orb emits expanding influence rings that ripple through nearby geometry. | “Влияние” / “Как сильно ты влияешь?” |
| 11–15s | Ten translucent question bubbles assemble in a curved row as the camera falls past them. | Who Knows Me / “10 вопросов. Кто знает тебя?” |
| 15–22s | Three glass app tiles converge while the camera pulls back; the orb settles beside the APP M title and CTA. | “ИИ • Нейросети • Приложения”; “Эксперименты. Мы создаём.”; “Открой больше возможностей!”; “Подписывайся • @app_1m” |

## Camera / depth
- One Catmull-Rom camera spline; dive, drop, lateral orbit, pass through the question field, final pull-back.
- Four depth bands: foreground hero; app props; typography and luminous forms; distant particle/sky layers.
- Distant text uses a blur shader; glow uses emissive materials and UnrealBloomPass.
- Camera offset proof: render frame 300 at offsets 0 and 0.12 world units.

## Character animation
- Frame-seekable GSAP timeline; no wall-clock time or physics simulation.
- NEURO DUO: anticipation → split → spring overshoot → hand-off → merge.
- “Влияние”: squash on impact, then expanding rings.
- Who Knows Me: orb stretches forward as ten bubbles assemble.
- Final: orb settles and gently breathes.

## Audio / subtitle plan
- 112 BPM original procedural ambient/electronic synth, no third-party music.
- Voice-over fallback: no API key configured, so this render uses music and word-by-word subtitles only.
- Narration text: “Хватит просто читать про технологии. NEURO DUO — общение и испытания с друзьями. «Влияние» — проверь, как ты влияешь на других. Who Knows Me — десять вопросов о себе. APP M — ИИ, нейросети, приложения и эксперименты. Мы не просто рассказываем — мы создаём. Открой больше возможностей!”
- TTS environment variable for a future voice pass: ELEVENLABS_API_KEY.
- Subtitle windows: 0–3s hook; 3–7s NEURO DUO; 7–11s “Влияние”; 11–15s Who Knows Me; 15–22s channel close.

## Assets / limits
- assets/reference.mp4, assets/source.mp4 and Mini App screenshot files were not present in this branch at implementation time.
- Reference-specific motion breakdown cannot be truthfully documented until reference.mp4 is supplied; this storyboard uses only the written movement contract.
- No private Telegram notification or phone status bar footage is used.
- No fake Mini App UI: icons only.