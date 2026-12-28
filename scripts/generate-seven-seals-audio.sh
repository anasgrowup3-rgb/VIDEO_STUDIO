#!/usr/bin/env bash
set -euo pipefail
mkdir -p public/audio /tmp/seven-seals-audio
make_line() {
  local name="$1" text="$2"
  espeak-ng -v ru -s 150 -p 38 -a 175 -w "/tmp/seven-seals-audio/$name.wav" "$text"
}
make_line mira "Кай! Беги!"
make_line vard "Отдай девчонку."
make_line kai "Я сказал... не трогай её!"
make_line shadow "Седьмая печать... значит, пророчество началось."
ffmpeg -y -f lavfi -i anullsrc=r=44100:cl=mono -t 50 /tmp/seven-seals-audio/base.wav
ffmpeg -y -i /tmp/seven-seals-audio/base.wav \
  -i /tmp/seven-seals-audio/mira.wav -i /tmp/seven-seals-audio/vard.wav \
  -i /tmp/seven-seals-audio/kai.wav -i /tmp/seven-seals-audio/shadow.wav \
  -filter_complex "[1:a]adelay=5000|5000[a1];[2:a]adelay=16000|16000[a2];[3:a]adelay=29000|29000[a3];[4:a]adelay=42000|42000[a4];[0:a][a1][a2][a3][a4]amix=inputs=5:normalize=0,volume=1.5[out]" \
  -map "[out]" -t 50 -ar 44100 -ac 2 -c:a pcm_s16le public/audio/episode.wav
