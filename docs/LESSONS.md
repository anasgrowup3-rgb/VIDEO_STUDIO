# LESSONS — правила защиты утверждённых видеоверсий

## Защита утверждённых сцен и рендеров

- Утверждённые сцены не трогать без явной просьбы пользователя.
- Любые изменения выполнять точечно, только в затронутой сцене или элементе; не менять остальные утверждённые сцены и тайминги.
- После каждой правки обязательно показывать пользователю кадр изменённой сцены для визуальной проверки до продолжения.
- Перед перерисовкой всего ролика создавать новую отдельную Git-ветку; не перезаписывать и не изменять защищённую версию.
- Считать версию защищённой только после явного подтверждения пользователя; фиксировать её отдельным Git-тегом на соответствующем коммите.

## Режиссёрские принципы качества
- Дешёвая озвучка портит ролик сильнее, чем её отсутствие: по умолчанию без озвучки (музыка, звуки, текст), озвучка только с хорошим движком и обработкой.
- Если ты сам видишь на кадрах слабое место, это дефект: ролик не сдаётся, пока оно не исправлено.
- Ролики-слайды (заголовок и маленький объект) проигрывают историям с одним героем: герой, сюжет с поворотом, крупные объекты на весь кадр.

- 2026-12 | APP M promo was delivered at -30.1 LUFS with a valid AAC stream, so the audio was technically present but practically too quiet -> measure integrated LUFS and true peak, generate a full-duration music bed, and place frame-indexed SFX cues before rendering.
- 2026-12 | A robot hero was reduced to a generic glowing orb in the world composition -> keep the approved character as actual rounded 3D geometry with a visible face, limbs and brand detail; do not substitute a generic symbol.
- 2026-12 | GSAP timeline mutation inside a frame renderer obscured deterministic state -> derive animation values directly from the current frame using pure easing/interpolation functions.
