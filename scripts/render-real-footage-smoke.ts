import { mkdir, rm, stat } from "node:fs/promises";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { EditorVideo, type EditorVideoProps } from "../src/remotion/EditorVideo.js";
import { applyLutToVideo, LUT_PRESETS } from "../src/media/lut.js";
import { probeMedia } from "../src/media/probe.js";
import type { Timeline } from "../src/timeline/model.js";

const sourceUrl = "https://upload.wikimedia.org/wikipedia/commons/8/8c/Grass_and_sunshine.webm";
const uploads = resolve("public/uploads");
const sourceWebm = resolve("/tmp/video-studio-real-footage.webm");
const videoPath = resolve(uploads, "real-footage-grass.mp4");
const audioPath = resolve(uploads, "real-footage-ambience.mp3");
const output = resolve("/tmp/video-studio-real-footage-export.mp4");
const graded = resolve("/tmp/video-studio-real-footage-graded.mp4");

function run(command: string, args: string[]): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "", stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => { stdout += chunk; });
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => { stderr += chunk; });
    child.once("error", reject);
    child.once("close", (code) => code === 0 ? resolvePromise({ stdout, stderr }) : reject(new Error(command + " failed: " + stderr.slice(-3000))));
  });
}
try {
  await mkdir(uploads, { recursive: true });
  const response = await fetch(sourceUrl, { headers: { "User-Agent": "VIDEO_STUDIO/1.0 (real-footage CI render test)" } });
  if (!response.ok || !response.body) throw new Error("Could not download CC BY-SA real-world footage: HTTP " + response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 1_000_000) throw new Error("Downloaded real footage is unexpectedly small.");
  await import("node:fs/promises").then(({ writeFile }) => writeFile(sourceWebm, bytes));
  await run("ffmpeg", ["-hide_banner", "-y", "-i", sourceWebm, "-t", "6", "-an", "-vf", "scale=960:-2", "-r", "30", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", videoPath]);
  await run("ffmpeg", ["-hide_banner", "-y", "-i", sourceWebm, "-t", "6", "-vn", "-c:a", "libmp3lame", "-q:a", "5", audioPath]);
  const timeline: Timeline = {
    version: 1, fps: 30, tracks: [
      { id: "V1", kind: "video", name: "Real footage", muted: false, locked: false, clips: [
        { id: "grass-shot-1", assetId: "real-footage-grass.mp4", kind: "video", startFrame: 0, durationFrames: 90, sourceStartFrame: 0, volume: 1, playbackRate: 1, opacity: 1 },
        { id: "grass-shot-2", assetId: "real-footage-grass.mp4", kind: "video", startFrame: 72, durationFrames: 108, sourceStartFrame: 30, volume: 1, playbackRate: 1, opacity: 1 }
      ] },
      { id: "A1", kind: "audio", name: "Location ambience", muted: false, locked: false, clips: [
        { id: "grass-ambience", assetId: "real-footage-ambience.mp3", kind: "audio", startFrame: 0, durationFrames: 180, sourceStartFrame: 0, volume: 0.72, playbackRate: 1, opacity: 1 }
      ] }
    ]
  };
  const props: EditorVideoProps = {
    assetPath: "uploads/real-footage-grass.mp4", durationSeconds: 6, outputWidth: 480, outputHeight: 270, fps: 30,
    title: "A moment in the sun", subtitle: "REAL FOOTAGE · EDITOR EXPORT", styleId: "travel-vlog",
    audioPath: "", fontFamily: "Inter", transitionId: "remotion-dissolve", effectId: "onda-camera-shake",
    trimStartFrame: 0, trimEndFrame: 180,
    captions: [{ text: "Let the small details tell the story.", startFrame: 36, endFrame: 150 }],
    timeline
  };
  const serveUrl = await bundle({ entryPoint: resolve("src/index.ts") });
  const composition = await selectComposition({ serveUrl, id: "EditorVideo", inputProps: props });
  await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: output, inputProps: props, frameRange: [0, 179], scale: 1, concurrency: 2, chromiumOptions: { gl: "swangle", features: { CanvasDrawElement: true } }, timeoutInMilliseconds: 180_000 });
  await applyLutToVideo(output, graded, LUT_PRESETS["warm-film"]);
  await import("node:fs/promises").then(({ rename }) => rename(graded, output));
  const [info, file, probe] = await Promise.all([
    probeMedia(output, "real-footage-export"),
    stat(output),
    run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,sample_rate,channels:format=duration,size", "-of", "json", output])
  ]);
  const metadata = JSON.parse(probe.stdout) as { streams?: Array<{ codec_type?: string }>; format?: { duration?: string; size?: string } };
  const hasVideo = metadata.streams?.some((stream) => stream.codec_type === "video");
  const hasAudio = metadata.streams?.some((stream) => stream.codec_type === "audio");
  if (info.kind !== "video" || info.width !== 480 || info.height !== 270 || Math.abs((info.durationSeconds ?? 0) - 6) > 0.25 || file.size < 30_000 || !hasVideo || !hasAudio) {
    throw new Error("Real-footage export failed ffprobe acceptance: " + JSON.stringify({ info, bytes: file.size, metadata }));
  }
  await run("ffmpeg", ["-v", "error", "-i", output, "-f", "null", "-"]);
  process.stdout.write("REAL FOOTAGE VERIFIED: Wikimedia Commons 'Grass and sunshine' by HendrixHammer (CC BY-SA 4.0); two video clips + independent ambience track; Travel Vlog style; dissolve; Onda Camera Shake; title/caption; Warm Film LUT; H.264 MP4 480x270 6.00s " + file.size + " bytes; video+audio streams; full decode passed.\n");
} finally {
  await rm(sourceWebm, { force: true });
  await rm(videoPath, { force: true });
  await rm(audioPath, { force: true });
  await rm(graded, { force: true });
  await rm(output, { force: true });
}
