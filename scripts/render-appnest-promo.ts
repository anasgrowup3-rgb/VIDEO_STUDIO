import { mkdir, copyFile, readFile, rm, stat, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import type { EditorVideoProps } from "../src/remotion/EditorVideo.js";
import type { Timeline } from "../src/timeline/model.js";

const FPS = 30, WIDTH = 1080, HEIGHT = 1920, TOTAL_FRAMES = 900;
const OUT = resolve("out"), UPLOADS = resolve("public/uploads");
const MODEL = process.env.PIPER_MODEL_PATH ?? "/tmp/appnest-piper/ru_RU-denis-medium.onnx";
const CARD = process.env.PIPER_MODEL_CARD ?? "/tmp/appnest-piper/MODEL_CARD";
const PYTHON = process.env.PIPER_PYTHON ?? "python3";
const lines = [
  { start: 0, end: 150, text: "Хорошие Android-приложения не обязательно должны стоить денег." },
  { start: 150, end: 360, text: "В APPNEST ты сможешь находить бесплатные приложения для Android и открывать для себя новые полезные инструменты." },
  { start: 360, end: 600, text: "А если ты сам создаёшь приложения — поделись своей работой. Пусть другие узнают о твоём проекте и попробуют его." },
  { start: 600, end: 780, text: "Одно место для тех, кто ищет приложения, и тех, кто их создаёт." },
  { start: 780, end: 900, text: "APPNEST. Создавай. Делись. Открывай." }
];
const scenes = [
  { id: "appnest-scene-1", composition: "AppNestScene1", file: "appnest-scene-1.mp4", start: 0, frames: 150 },
  { id: "appnest-scene-2", composition: "AppNestScene2", file: "appnest-scene-2.mp4", start: 132, frames: 228 },
  { id: "appnest-scene-3", composition: "AppNestScene3", file: "appnest-scene-3.mp4", start: 342, frames: 258 },
  { id: "appnest-scene-4", composition: "AppNestScene4", file: "appnest-scene-4.mp4", start: 582, frames: 198 },
  { id: "appnest-scene-5", composition: "AppNestScene5", file: "appnest-scene-5.mp4", start: 762, frames: 138 }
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
  const value = Number(result.stdout.trim());
  if (!Number.isFinite(value) || value <= 0) throw new Error("Invalid audio duration: " + path);
  return value;
}
async function loudness(path: string): Promise<{ meanDb: number; maxDb: number }> {
  const result = await run("ffmpeg", ["-hide_banner", "-i", path, "-af", "volumedetect", "-f", "null", "-"]);
  const meanDb = Number(/mean_volume:\s*(-?[0-9.]+) dB/.exec(result.stderr)?.[1]);
  const maxDb = Number(/max_volume:\s*(-?[0-9.]+) dB/.exec(result.stderr)?.[1]);
  if (!Number.isFinite(meanDb) || !Number.isFinite(maxDb)) throw new Error("Audio loudness could not be measured: " + path);
  return { meanDb, maxDb };
}
async function synthesize(index: number, line: typeof lines[number]) {
  const raw = resolve("/tmp/appnest-voice-" + (index + 1) + "-raw.wav");
  const file = join(UPLOADS, "appnest-voice-" + (index + 1) + ".wav");
  await run(PYTHON, ["-m", "piper_tts", "-m", MODEL, "-f", raw, "--", line.text]);
  const rawDuration = await duration(raw);
  const budget = (line.end - line.start) / FPS - 0.18;
  const speed = rawDuration > budget ? rawDuration / budget : 1;
  if (speed > 1.18) throw new Error("Narration line " + (index + 1) + " does not fit its scene (" + rawDuration.toFixed(2) + "s).");
  const filters = (speed > 1.005 ? "atempo=" + speed.toFixed(3) + "," : "") + "loudnorm=I=-16:TP=-2:LRA=7,apad=pad_dur=0.12";
  await run("ffmpeg", ["-hide_banner", "-y", "-i", raw, "-af", filters, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", file]);
  const seconds = await duration(file), frames = Math.ceil(seconds * FPS), stats = await loudness(file);
  if (line.start + frames > line.end || stats.meanDb < -35 || stats.maxDb < -18) throw new Error("Narration line " + (index + 1) + " failed timing/loudness QC.");
  await rm(raw, { force: true });
  return { assetId: "appnest-voice-" + (index + 1) + ".wav", durationSeconds: seconds, durationFrames: frames, speedFactor: speed, loudness: stats };
}
async function main() {
  await mkdir(OUT, { recursive: true });
  await mkdir(UPLOADS, { recursive: true });
  const modelInfo = await stat(MODEL), modelCard = await readFile(CARD, "utf8");
  if (modelInfo.size < 10_000_000 || !modelCard.includes("CC0") || !/rdh base model/i.test(modelCard)) throw new Error("Russian Piper model/license verification failed.");
  const musicFile = join(UPLOADS, "appnest-music.ogg");
  await copyFile(resolve("public/assets/music/cc0/menu-loop.ogg"), musicFile);
  const sfx = [
    { file: "appnest-sfx-swipe.ogg", source: "public/assets/audio/cc0/transition/fs-702773-swipe-wav.ogg", start: 132, volume: 0.13 },
    { file: "appnest-sfx-typing.ogg", source: "public/assets/audio/cc0/typing/fs-323432-typing.ogg", start: 342, volume: 0.09 },
    { file: "appnest-sfx-impact.ogg", source: "public/assets/audio/cc0/impact/fs-177242-cinematic-impact.ogg", start: 582, volume: 0.12 },
    { file: "appnest-sfx-whoosh.ogg", source: "public/assets/audio/cc0/whoosh/fs-683101-quick-woosh.ogg", start: 762, volume: 0.11 }
  ];
  for (const cue of sfx) await copyFile(resolve(cue.source), join(UPLOADS, cue.file));
  const voices = [];
  for (let i = 0; i < lines.length; i++) voices.push(await synthesize(i, lines[i]!));

  const serveUrl = await bundle({ entryPoint: resolve("src/index.ts") });
  const bundledUploads = join(serveUrl, "public", "uploads");
  await mkdir(bundledUploads, { recursive: true });
  for (const scene of scenes) {
    const output = join(UPLOADS, scene.file);
    const composition = await selectComposition({ serveUrl, id: scene.composition });
    await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: output, chromiumOptions: { gl: "swangle", features: { CanvasDrawElement: true } }, timeoutInMilliseconds: 180000, concurrency: 2 });
    const metadata = JSON.parse((await run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate", "-show_entries", "format=duration", "-of", "json", output])).stdout);
    const video = metadata.streams?.find((stream: any) => stream.codec_type === "video");
    if (video?.codec_name !== "h264" || video.width !== WIDTH || video.height !== HEIGHT || video.r_frame_rate !== "30/1" || Math.abs(Number(metadata.format?.duration) - scene.frames / FPS) > 0.04) throw new Error("Scene failed FFprobe: " + scene.composition);
    await copyFile(output, join(bundledUploads, scene.file));
  }

  const audioClips: Timeline["tracks"][number]["clips"] = [{
    id: "appnest-music-bed", assetId: "appnest-music.ogg", kind: "audio", startFrame: 0, durationFrames: TOTAL_FRAMES,
    sourceStartFrame: 0, volume: 0.14, playbackRate: 1, opacity: 1, fadeInFrames: 60, fadeOutFrames: 90, loop: true
  }];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!, voice = voices[i]!;
    audioClips.push({ id: "appnest-voice-" + (i + 1), assetId: voice.assetId, kind: "audio", startFrame: line.start,
      durationFrames: voice.durationFrames, sourceStartFrame: 0, volume: 1, playbackRate: 1, opacity: 1, fadeInFrames: 4, fadeOutFrames: 8, loop: false });
  }
  for (const cue of sfx) {
    const seconds = await duration(join(UPLOADS, cue.file));
    audioClips.push({ id: cue.file.replace(/[^a-z0-9]+/gi, "-").toLowerCase(), assetId: cue.file, kind: "audio", startFrame: cue.start,
      durationFrames: Math.max(1, Math.min(60, Math.ceil(seconds * FPS))), sourceStartFrame: 0, volume: cue.volume, playbackRate: 1, opacity: 1,
      fadeInFrames: 3, fadeOutFrames: 10, loop: false });
  }
  const timeline: Timeline = {
    version: 1, fps: FPS,
    tracks: [
      { id: "V1", kind: "video", name: "APPNEST scenes", muted: false, locked: true, clips: scenes.map((scene) => ({
        id: scene.id, assetId: scene.file, kind: "video" as const, startFrame: scene.start, durationFrames: scene.frames,
        sourceStartFrame: 0, volume: 0, playbackRate: 1, opacity: 1, fadeInFrames: 0, fadeOutFrames: 0, loop: false
      })) },
      { id: "A1", kind: "audio", name: "Narration / Music / SFX", muted: false, locked: false, clips: audioClips }
    ]
  };
  await writeFile(join(OUT, "appnest-promotional-timeline.json"), JSON.stringify(timeline, null, 2));
  const props: EditorVideoProps = {
    assetPath: "", durationSeconds: 30, outputWidth: WIDTH, outputHeight: HEIGHT, fps: FPS,
    title: "", subtitle: "", styleId: "cinematic-documentary", audioPath: "", fontFamily: "Space Grotesk",
    transitionId: "remotion-fade", effectId: "onda-blur-reveal", trimStartFrame: 0, trimEndFrame: TOTAL_FRAMES,
    captions: [], timeline
  };
  const composition = await selectComposition({ serveUrl, id: "EditorVideo", inputProps: props });
  const raw = join(OUT, "appnest-promotional-raw.mp4"), final = join(OUT, "appnest-promotional-30s.mp4");
  await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: raw, inputProps: props, audioCodec: "aac", audioBitrate: "192k",
    pixelFormat: "yuv420p", chromiumOptions: { gl: "swangle", features: { CanvasDrawElement: true } }, timeoutInMilliseconds: 600000, concurrency: 2 });
  await run("ffmpeg", ["-hide_banner", "-y", "-i", raw, "-t", "30", "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", final]);
  const probe = JSON.parse((await run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_name,codec_type,width,height,r_frame_rate,sample_rate,channels",
    "-show_entries", "format=duration,size", "-of", "json", final])).stdout);
  const video = probe.streams?.find((stream: any) => stream.codec_type === "video");
  const audio = probe.streams?.find((stream: any) => stream.codec_type === "audio");
  const seconds = Number(probe.format?.duration);
  if (video?.codec_name !== "h264" || video.width !== WIDTH || video.height !== HEIGHT || video.r_frame_rate !== "30/1" ||
      audio?.codec_name !== "aac" || audio.sample_rate !== "48000" || audio.channels !== 2 || Math.abs(seconds - 30) > 0.03) throw new Error("Final APPNEST MP4 failed stream/duration validation: " + JSON.stringify(probe));
  await run("ffmpeg", ["-v", "error", "-i", final, "-f", "null", "-"]);
  const finalLoudness = await loudness(final);
  if (finalLoudness.meanDb < -32 || finalLoudness.maxDb < -12) throw new Error("Final audio mix is too quiet: " + JSON.stringify(finalLoudness));
  const windows = [];
  for (let i = 0; i < lines.length; i++) {
    const start = lines[i]!.start / FPS + 0.65;
    const sample = await run("ffmpeg", ["-hide_banner", "-ss", start.toFixed(2), "-t", "1.2", "-i", final, "-af", "volumedetect", "-f", "null", "-"]);
    const mean = Number(/mean_volume:\s*(-?[0-9.]+) dB/.exec(sample.stderr)?.[1]);
    if (!Number.isFinite(mean) || mean < -36) throw new Error("Audio is not audible in narration window " + (i + 1));
    windows.push({ scene: i + 1, startSeconds: start, meanDb: mean });
  }
  await run("ffmpeg", ["-hide_banner", "-y", "-i", final, "-vf", "select='eq(n,45)+eq(n,225)+eq(n,450)+eq(n,675)+eq(n,840)',scale=360:640,tile=3x2", "-frames:v", "1", join(OUT, "appnest-contact-sheet.png")]);
  await writeFile(join(OUT, "appnest-promotional-30s.ffprobe.json"), JSON.stringify(probe, null, 2));
  const srt = lines.map((line, i) => {
    const stamp = (seconds: number) => {
      const ms = Math.round(seconds * 1000), h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000), milli = ms % 1000;
      return [String(h).padStart(2, "0"), String(m).padStart(2, "0"), String(s).padStart(2, "0")].join(":") + "," + String(milli).padStart(3, "0");
    };
    return (i + 1) + "\n" + stamp(line.start / FPS) + " --> " + stamp(line.end / FPS) + "\n" + line.text;
  }).join("\n\n") + "\n";
  await writeFile(join(OUT, "appnest-promotional-captions.srt"), srt);
  const report = {
    durationSeconds: seconds, frames: TOTAL_FRAMES, fps: FPS, width: WIDTH, height: HEIGHT,
    videoCodec: video.codec_name, audioCodec: audio.codec_name, audioSampleRate: audio.sample_rate, audioChannels: audio.channels,
    narrationEngine: "Piper TTS 1.9.0 local/offline", voiceModel: "ru_RU-denis-medium", voiceModelLicense: "CC0 dataset; rdh base model card verified",
    narration: lines, voiceFiles: voices, music: { file: "CC0 menu loop", volume: 0.14, loop: true },
    soundEffects: sfx.map((cue) => ({ file: cue.file, startFrame: cue.start, volume: cue.volume, license: "CC0 1.0" })),
    finalLoudness, audioWindows: windows,
    qc: { ffprobe: "passed", fullFfmpegDecode: "passed", audioLoudness: "passed", fiveAudioWindowsAudible: "passed", contactSheet: "generated" },
    logo: "No APPNEST logo asset in VIDEO_STUDIO; typographic APPNEST wordmark used."
  };
  await writeFile(join(OUT, "appnest-promotional-report.json"), JSON.stringify(report, null, 2));
  await rm(raw, { force: true });
  process.stdout.write("APPNEST PROMO VERIFIED: 30.00s 1080x1920 30fps H.264/AAC 48kHz stereo; Russian narration, CC0 music and SFX; full decode and audio loudness checks passed.\n");
}
await main();
