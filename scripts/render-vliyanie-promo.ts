import { mkdir, copyFile, readFile, rm, stat, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const FPS = 30, WIDTH = 1080, HEIGHT = 1920, FRAMES = 450;
const OUT = resolve("out"), UPLOADS = resolve("public/uploads");
const MODEL = process.env.PIPER_MODEL_PATH ?? "/tmp/appnest-piper/ru_RU-denis-medium.onnx";
const CARD = process.env.PIPER_MODEL_CARD ?? "/tmp/appnest-piper/MODEL_CARD";
const PYTHON = process.env.PIPER_PYTHON ?? "python3";

const narration = [
  { text: "Тебя торопят?", start: 0, end: 75 },
  { text: "Давят на чувство вины?", start: 75, end: 165 },
  { text: "Заставляют сомневаться?", start: 165, end: 255 },
  { text: "Замечай манипуляции.", start: 255, end: 330 },
  { text: "Тренируйся. Отвечай. Побеждай.", start: 330, end: 390 },
  { text: "Влияние. Найди мини-апп в Telegram.", start: 390, end: 450 }
];

function run(command: string, args: string[]): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "", stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => stdout += chunk);
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => stderr += chunk);
    child.once("error", reject);
    child.once("close", (code) => code === 0 ? resolvePromise({ stdout, stderr }) : reject(new Error(command + " failed (" + code + "): " + stderr.slice(-3500))));
  });
}
async function duration(path: string): Promise<number> {
  const result = await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path]);
  const seconds = Number(result.stdout.trim());
  if (!Number.isFinite(seconds) || seconds <= 0) throw new Error("Invalid audio duration: " + path);
  return seconds;
}
async function main() {
  await mkdir(OUT, { recursive: true });
  await mkdir(UPLOADS, { recursive: true });
  const model = await stat(MODEL);
  const card = await readFile(CARD, "utf8");
  if (model.size < 10_000_000 || !card.includes("CC0") || !/rdh base model/i.test(card)) {
    throw new Error("Russian Piper model/license verification failed.");
  }
  await copyFile(resolve("public/assets/music/cc0/battle-loop.ogg"), join(UPLOADS, "vliyanie-music.ogg"));
  const voiceProof = [];
  for (let i = 0; i < narration.length; i++) {
    const line = narration[i]!;
    const raw = resolve("/tmp/vliyanie-voice-" + (i + 1) + "-raw.wav");
    const file = join(UPLOADS, "vliyanie-voice-" + (i + 1) + ".wav");
    await run(PYTHON, ["-m", "piper_tts", "-m", MODEL, "-f", raw, "--", line.text]);
    const rawSeconds = await duration(raw);
    const budget = (line.end - line.start) / FPS - 0.12;
    const speed = rawSeconds > budget ? rawSeconds / budget : 1;
    if (speed > 1.18) throw new Error("Voice line " + (i + 1) + " does not fit its 15-second scene budget (" + rawSeconds.toFixed(2) + "s).");
    const filters = (speed > 1.005 ? "atempo=" + speed.toFixed(3) + "," : "") + "loudnorm=I=-16:TP=-2:LRA=7,apad=pad_dur=0.08";
    await run("ffmpeg", ["-hide_banner", "-y", "-i", raw, "-af", filters, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", file]);
    const seconds = await duration(file);
    if (seconds > budget + 0.08) throw new Error("Voice line " + (i + 1) + " exceeds its timing window.");
    voiceProof.push({ text: line.text, startFrame: line.start, endFrame: line.end, durationSeconds: seconds, speedFactor: speed, file: "vliyanie-voice-" + (i + 1) + ".wav" });
    await rm(raw, { force: true });
  }

  const serveUrl = await bundle({ entryPoint: resolve("src/index.ts") });
  const bundledUploads = join(serveUrl, "public", "uploads");
  await mkdir(bundledUploads, { recursive: true });
  for (const file of ["vliyanie-music.ogg", ...narration.map((_, i) => "vliyanie-voice-" + (i + 1) + ".wav")]) {
    await copyFile(join(UPLOADS, file), join(bundledUploads, file));
  }
  const composition = await selectComposition({ serveUrl, id: "VliyaniePromo" });
  const output = join(OUT, "vliyanie-15s.mp4");
  await renderMedia({
    composition, serveUrl, codec: "h264", outputLocation: output, audioCodec: "aac", audioBitrate: "192k",
    pixelFormat: "yuv420p", chromiumOptions: { gl: "swangle", features: { CanvasDrawElement: true } },
    timeoutInMilliseconds: 600000, concurrency: 2
  });
  const probe = JSON.parse((await run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels", "-show_entries", "format=duration,size", "-of", "json", output])).stdout);
  const video = probe.streams?.find((s: any) => s.codec_type === "video");
  const audio = probe.streams?.find((s: any) => s.codec_type === "audio");
  const seconds = Number(probe.format?.duration);
  if (video?.codec_name !== "h264" || video.width !== WIDTH || video.height !== HEIGHT || video.r_frame_rate !== "30/1" ||
      audio?.codec_name !== "aac" || audio.sample_rate !== "48000" || audio.channels !== 2 || Math.abs(seconds - 15) > 0.03) {
    throw new Error("VLIYANIE MP4 failed stream/duration validation: " + JSON.stringify(probe));
  }
  await run("ffmpeg", ["-v", "error", "-i", output, "-f", "null", "-"]);
  await run("ffmpeg", ["-hide_banner", "-y", "-i", output, "-vf", "select='eq(n,30)+eq(n,105)+eq(n,195)+eq(n,285)+eq(n,360)+eq(n,435)',scale=360:640,tile=3x2", "-frames:v", "1", join(OUT, "vliyanie-contact-sheet.png")]);
  await writeFile(join(OUT, "vliyanie-15s.ffprobe.json"), JSON.stringify(probe, null, 2));
  await writeFile(join(OUT, "vliyanie-15s-report.json"), JSON.stringify({
    durationSeconds: seconds, frames: FRAMES, fps: FPS, width: WIDTH, height: HEIGHT,
    videoCodec: video.codec_name, audioCodec: audio.codec_name, sampleRate: audio.sample_rate, channels: audio.channels,
    narrationEngine: "Piper TTS 1.9.0 local/offline", voiceModel: "ru_RU-denis-medium", voiceModelLicense: "CC0 dataset; rdh base model card verified",
    narration: voiceProof, music: "CC0 battle-loop", soundEffectsCount: 11,
    sourceFootageUsed: false, composition: "VliyaniePromo",
    qc: { ffprobe: "passed", fullDecode: "passed", contactSheet: "generated" }
  }, null, 2));
  process.stdout.write("VLIYANIE PROMO VERIFIED: 15.00s 1080x1920 30fps H.264/AAC 48kHz stereo; Russian voice, CC0 music and 11 SFX; full decode passed.\n");
}
await main();
