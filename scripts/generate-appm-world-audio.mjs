import { mkdir, writeFile } from "node:fs/promises";
const RATE = 48000, SECONDS = 22, COUNT = RATE * SECONDS;
const output = "output/appm-22s-music.wav";
await mkdir("output", { recursive: true });
const pcm = Buffer.alloc(COUNT * 2);
const bpm = 112, beat = 60 / bpm;
const notes = [110, 164.81, 220, 261.63, 329.63, 392];
const starts = [0, 90, 210, 330, 450].map((f) => f / 30);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
for (let i = 0; i < COUNT; i++) {
  const t = i / RATE, bar = Math.floor(t / (beat * 4)), root = notes[[0, 2, 4, 1, 3, 5][bar % 6]];
  const fadeIn = clamp(t / 1.2, 0, 1), fadeOut = clamp((SECONDS - t) / 1.5, 0, 1);
  const pad = Math.sin(2 * Math.PI * root * t) * 0.045 + Math.sin(2 * Math.PI * root * 1.5 * t + 0.3) * 0.025 + Math.sin(2 * Math.PI * root * 2 * t + 0.8) * 0.012;
  const sub = Math.sin(2 * Math.PI * (root / 2) * t) * 0.026;
  const phase = (t % beat) / beat;
  const pulse = Math.exp(-phase * 18) * Math.sin(2 * Math.PI * root * 2 * t) * 0.032;
  const tickPhase = (t % (beat * 2)) / (beat * 2);
  const tick = Math.exp(-tickPhase * 48) * Math.sin(2 * Math.PI * 1800 * t) * 0.006;
  let fx = 0;
  for (const at of starts) {
    const dt = t - at;
    if (dt >= 0 && dt < 0.08) fx += Math.exp(-dt * 46) * Math.sin(2 * Math.PI * (1200 + dt * 900) * dt) * 0.018;
  }
  const l = (pad + sub + pulse + tick + fx) * fadeIn * fadeOut;
  const r = (pad * 0.92 + sub + pulse * 0.88 + tick * 0.7 + fx) * fadeIn * fadeOut;
  const mono = Math.tanh((l + r) * 1.45) * 0.5;
  pcm.writeInt16LE(Math.round(clamp(mono, -1, 1) * 32767), i * 2);
}
const header = Buffer.alloc(44);
header.write("RIFF", 0); header.writeUInt32LE(36 + pcm.length, 4); header.write("WAVE", 8);
header.write("fmt ", 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22); header.writeUInt32LE(RATE, 24); header.writeUInt32LE(RATE * 2, 28);
header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34); header.write("data", 36); header.writeUInt32LE(pcm.length, 40);
await writeFile(output, Buffer.concat([header, pcm]));
console.log(JSON.stringify({ output, seconds: SECONDS, sampleRate: RATE, bpm, source: "original procedural synth; no third-party music" }, null, 2));
