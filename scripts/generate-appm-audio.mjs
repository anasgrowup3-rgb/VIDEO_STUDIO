import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const RATE = 48_000;
const OUT = resolve("public/assets/appm");
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const envelope = (t, duration, attack, release) =>
  Math.min(clamp(t / attack), clamp((duration - t) / release));
const seeded = (seed) => {
  let state = seed >>> 0;
  return () => { state = (1664525 * state + 1013904223) >>> 0; return state / 0xffffffff * 2 - 1; };
};

async function writeStereoWav(name, left, right) {
  const frames = left.length, bytes = frames * 4;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0); header.writeUInt32LE(36 + bytes, 4); header.write("WAVE", 8);
  header.write("fmt ", 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20);
  header.writeUInt16LE(2, 22); header.writeUInt32LE(RATE, 24); header.writeUInt32LE(RATE * 4, 28);
  header.writeUInt16LE(4, 32); header.writeUInt16LE(16, 34); header.write("data", 36); header.writeUInt32LE(bytes, 40);
  const data = Buffer.alloc(bytes);
  for (let i = 0; i < frames; i++) {
    data.writeInt16LE(Math.round(clamp(left[i], -1, 1) * 32767), i * 4);
    data.writeInt16LE(Math.round(clamp(right[i], -1, 1) * 32767), i * 4 + 2);
  }
  await writeFile(resolve(OUT, name), Buffer.concat([header, data]));
}

async function renderMusic() {
  const duration = 22, frames = duration * RATE;
  const left = new Float32Array(frames), right = new Float32Array(frames);
  const bpm = 112, beat = 60 / bpm;
  const chords = [
    [130.81, 155.56, 196.00], [110.00, 130.81, 164.81],
    [146.83, 174.61, 220.00], [123.47, 146.83, 185.00]
  ];
  const noise = seeded(0xA991);
  for (let i = 0; i < frames; i++) {
    const t = i / RATE, bar = Math.floor(t / (beat * 4)) % chords.length;
    const chord = chords[bar], local = (t % (beat * 4)) / (beat * 4);
    const fade = envelope(t, duration, 0.9, 1.1);
    const phase = t % beat;
    const kickEnv = Math.exp(-phase * 17);
    let pad = 0;
    for (let j = 0; j < chord.length; j++) {
      const f = chord[j];
      pad += Math.sin(2 * Math.PI * f * t + Math.sin(t * 0.31 + j) * 0.08) * (j === 0 ? 0.12 : 0.075);
      pad += Math.sin(2 * Math.PI * f * 2.003 * t) * 0.018;
    }
    const bass = Math.sin(2 * Math.PI * (55 + (bar % 2) * 5) * t) * (0.12 + Math.pow(Math.max(0, 1 - phase / 0.32), 3) * 0.16);
    const kick = Math.sin(2 * Math.PI * (74 - 28 * clamp(phase / 0.18)) * t) * kickEnv * 0.2;
    const air = noise() * 0.005 * (0.5 + 0.5 * Math.sin(t * 0.17));
    const sample = (pad + bass + kick + air) * fade * 0.8;
    left[i] = sample * (0.97 + 0.03 * Math.sin(local * Math.PI * 2));
    right[i] = sample * (0.97 + 0.03 * Math.cos(local * Math.PI * 2));
  }
  await writeStereoWav("appm-music.wav", left, right);
}

async function renderEffect(name, duration, synth) {
  const frames = Math.ceil(duration * RATE), left = new Float32Array(frames), right = new Float32Array(frames);
  const random = seeded(name.length * 313 + frames);
  let peak = 0;
  for (let i = 0; i < frames; i++) {
    const t = i / RATE, sample = synth(t, duration, random);
    left[i] = sample * 0.82;
    right[i] = sample * 0.78 + Math.sin(t * 31) * sample * 0.015;
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
  }
  const gain = peak > 0.88 ? 0.88 / peak : 1;
  for (let i = 0; i < frames; i++) { left[i] *= gain; right[i] *= gain; }
  await writeStereoWav(name + ".wav", left, right);
}

await mkdir(OUT, { recursive: true });
await renderMusic();
await renderEffect("appm-hit", 0.72, (t, d, rand) => {
  const env = Math.exp(-t * 7.8), f = 92 - 42 * clamp(t / d);
  return (Math.sin(2 * Math.PI * f * t) * 0.75 + rand() * Math.exp(-t * 34) * 0.18) * env;
});
await renderEffect("appm-impact", 0.82, (t, d, rand) => {
  const env = Math.exp(-t * 5.5), f = 128 - 86 * clamp(t / d);
  return (Math.sin(2 * Math.PI * f * t) * 0.78 + rand() * Math.exp(-t * 16) * 0.25) * env;
});
await renderEffect("appm-portal", 1.35, (t, d, rand) => {
  const p = clamp(t / d), env = Math.sin(Math.PI * p) ** 1.4;
  return (rand() * 0.22 + Math.sin(2 * Math.PI * (180 * t + 360 * t * t)) * 0.24 + Math.sin(2 * Math.PI * (420 + 540 * p) * t) * 0.12) * env;
});
await renderEffect("appm-click", 0.2, (t, d, rand) => {
  const env = Math.exp(-t * 38);
  return (Math.sin(2 * Math.PI * 1450 * t) * 0.5 + Math.sin(2 * Math.PI * 2180 * t) * 0.2 + rand() * 0.12) * env;
});
await renderEffect("appm-rise", 1.55, (t, d, rand) => {
  const p = clamp(t / d), env = Math.sin(Math.PI * p) ** 0.8, f = 150 + 680 * p * p;
  return (Math.sin(2 * Math.PI * f * t) * 0.34 + Math.sin(2 * Math.PI * f * 1.5 * t) * 0.16 + rand() * 0.08) * env;
});
console.log("Generated 22-second deterministic APP M score and five original SFX files.");
