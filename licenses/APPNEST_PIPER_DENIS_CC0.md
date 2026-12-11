# APPNEST promotional narration voice

The APPNEST promo CI render uses the Russian Piper voice `ru_RU-denis-medium` from the official `rhasspy/piper-voices` repository.

- Model card: https://huggingface.co/rhasspy/piper-voices/tree/main/ru/ru_RU/denis/medium
- Dataset: https://github.com/OHF-Voice/voice-datasets
- The model card identifies the training dataset as CC0 and the base as the CC0 `rdh` model.
- The model and matching JSON configuration are downloaded only during CI; they are not committed or bundled into VIDEO_STUDIO.
- Piper runtime is installed only in the ephemeral GitHub Actions runner to synthesize the audio. It is not a VIDEO_STUDIO application dependency.
- Generated narration is rendered into WAV and mixed into the existing Remotion EditorVideo timeline.
