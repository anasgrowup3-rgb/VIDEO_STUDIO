import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const sampleRate = 48000;
const outputDir = join(process.cwd(), "public", "assets", "audio");

function wav(samples) {
  const dataBytes = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataBytes);
  buffer.write("RIFF", 0); buffer.writeUInt32LE(36 + dataBytes, 4);
  buffer.write("WAVE", 8); buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22); buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28); buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34); buffer.write("data", 36);
  buffer.writeUInt32LE(dataBytes, 40);
  samples.forEach((sample, index) => buffer.writeInt16LE(Math.max(-1, Math.min(1, sample)) * 32767, 44 + index * 2));
  return buffer;
}

function envelope(t, duration, attack = 0.01, release = 0.12) {
  return Math.min(1, t / attack, (duration - t) / release, 1);
}

function makeTone(duration, fn) {
  const count = Math.floor(duration * sampleRate);
  const samples = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const t = i / sampleRate;
    samples[i] = Math.tanh(fn(t, duration)) * envelope(t, duration);
  }
  return samples;
}

const assets = [
  ["ui-click.wav", makeTone(0.12, (t) => 0.42 * Math.sin(2 * Math.PI * 1250 * t) * Math.exp(-t * 24))],
  ["soft-pop.wav", makeTone(0.28, (t) => 0.65 * Math.sin(2 * Math.PI * (180 - 90 * t) * t) * Math.exp(-t * 10))],
  ["cinematic-impact.wav", makeTone(0.9, (t) => (0.6 * Math.sin(2 * Math.PI * 55 * t) + 0.25 * Math.sin(2 * Math.PI * 82 * t)) * Math.exp(-t * 4))],
  ["transition-whoosh.wav", makeTone(0.85, (t, d) => {
    const sweep = Math.sin(2 * Math.PI * (120 + 1400 * t / d) * t);
    const noise = Math.sin(2 * Math.PI * 997 * t) * Math.sin(2 * Math.PI * 37 * t);
    return (0.35 * sweep + 0.18 * noise) * Math.sin(Math.PI * t / d);
  })],
  ["ambient-pulse.wav", makeTone(8, (t) => 0.12 * (Math.sin(2 * Math.PI * 110 * t) + 0.65 * Math.sin(2 * Math.PI * 164.81 * t) + 0.4 * Math.sin(2 * Math.PI * 220 * t)) / 2.05 * (0.8 + 0.2 * Math.sin(2 * Math.PI * 0.125 * t)))]
];

await mkdir(outputDir, { recursive: true });
for (const [name, samples] of assets) await writeFile(join(outputDir, name), wav(samples));
console.log(`Generated ${assets.length} original WAV assets at ${outputDir}`);
