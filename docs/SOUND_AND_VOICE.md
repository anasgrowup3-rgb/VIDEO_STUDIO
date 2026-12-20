# Sound and voice

Principle: no voice-over is better than a cheap voice-over. The reference videos work with music, sound effects and on-screen text. Default = NO voice-over.

## Voice-over (only if the user asks or the idea needs it)
Engine order:
1. A voice file supplied by the user (their own recording or a voice from a service they have).
2. Microsoft Edge neural voices via the edge-tts package (free, needs internet; Russian: ru-RU-SvetlanaNeural, ru-RU-DmitryNeural). This is an unofficial interface: mention that in the report and let the user decide on commercial use.
3. Piper is a fallback for drafts only, never for the final export.
Script: short sentences, up to 8 words, spoken language, punctuation for pauses, numbers written as words. Generate with 2 voices and pick the more natural one. Rate between -3% and +5%.
Voice processing chain (ffmpeg): high-pass 80 Hz, gentle compression (threshold about -18 dB, ratio 3), presence boost about +2 dB near 3 kHz, loudness of the voice stem about -16 LUFS.
Sync: derive phrase timings from the generated audio durations, put them in a timing table, and drive captions from it. Do not claim word-level alignment you do not have.

## Music
Pick by mood and 100-128 BPM; write the beat grid in the storyboard; cuts on beats; avoid audible loop seams (use 8-bar sections); fade out the last second; high-pass music under a voice. Duck music 10-12 dB under voice.

## Sound effects (frame-accurate, +/-1 frame)
- Word reveal: very short tick or pop 40-80 ms, pitch varied +/-2 semitones with a fixed seed, about -18 dBFS.
- Object or icon appears: pop plus a soft whoosh. Toggle/typing: click.
- Hero: soft squish on squash, small boing on stretch, tiny tick on blink.
- Transition: whoosh 300-500 ms (high-passed), low impact at the peak.
- Before the reveal: 0.2-0.3 s of silence, then the hit. Before the call to action: a riser of about 1 s.
- Never more than 3 effects at once. SFX sit 6-10 dB below music peaks. Write the whole thing as a table "frame -> sound" in the storyboard.

## Mix check
Final loudness -14 LUFS integrated, true peak <= -1 dBTP (two-pass loudnorm); voice about 6 dB above music. Report the numbers.
