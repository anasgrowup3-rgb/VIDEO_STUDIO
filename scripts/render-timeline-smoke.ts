import { mkdir, rm, stat } from "node:fs/promises";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { probeMedia } from "../src/media/probe.js";

const uploadDir = resolve("public/uploads");
const files = ["timeline-a.mp4", "timeline-b.mp4", "timeline-audio.wav"];
const output = "/tmp/video-studio-multitrack-smoke.mp4";

function run(command: string, args: string[]): Promise<void> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => stderr += chunk);
    child.on("error", reject);
    child.on("close", (code) => code === 0 ? resolvePromise() : reject(new Error(`${command} failed (${code}): ${stderr.slice(-2500)}`)));
  });
}

await mkdir(uploadDir, { recursive: true });
try {
  await run("ffmpeg", ["-hide_banner", "-y", "-f", "lavfi", "-i", "color=c=red:s=640x360:r=30:d=1.5", "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", resolve(uploadDir, files[0]!)]);
  await run("ffmpeg", ["-hide_banner", "-y", "-f", "lavfi", "-i", "color=c=blue:s=640x360:r=30:d=1.5", "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", resolve(uploadDir, files[1]!)]);
  await run("ffmpeg", ["-hide_banner", "-y", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=3", "-c:a", "pcm_s16le", resolve(uploadDir, files[2]!)]);
  const serveUrl = await bundle({ entryPoint: resolve("src/index.ts") });
  const fps = 30;
  const timeline = {
    version: 1 as const,
    fps,
    tracks: [
      { id: "V1", kind: "video" as const, name: "Video 1", muted: false, locked: false, clips: [
        { id: "red", assetId: files[0]!, kind: "video" as const, startFrame: 0, durationFrames: 45, sourceStartFrame: 0, volume: 1, playbackRate: 1, opacity: 1 },
        { id: "blue", assetId: files[1]!, kind: "video" as const, startFrame: 36, durationFrames: 54, sourceStartFrame: 0, volume: 1, playbackRate: 1, opacity: 1 }
      ] },
      { id: "A1", kind: "audio" as const, name: "Audio 1", muted: false, locked: false, clips: [
        { id: "music", assetId: files[2]!, kind: "audio" as const, startFrame: 0, durationFrames: 90, sourceStartFrame: 0, volume: 0.25, playbackRate: 1, opacity: 1 }
      ] }
    ]
  };
  const props = {
    assetPath: "", durationSeconds: 3, outputWidth: 640, outputHeight: 360, fps,
    title: "", subtitle: "", styleId: "cinematic-documentary", audioPath: "", fontFamily: "Inter",
    transitionId: "remotion-fade", effectId: "kinetic-title", trimStartFrame: 0, trimEndFrame: 90,
    captions: [], timeline, templateAssetPath: "", templateDurationFrames: 0
  };
  const composition = await selectComposition({ serveUrl, id: "EditorVideo", inputProps: props });
  await renderMedia({
    composition, serveUrl, codec: "h264", outputLocation: output, inputProps: props,
    chromiumOptions: { gl: "swangle", features: { CanvasDrawElement: true } },
    timeoutInMilliseconds: 120_000
  });
  const info = await probeMedia(output, "multitrack-smoke");
  const file = await stat(output);
  if (info.kind !== "video" || info.width !== 640 || info.height !== 360 || Math.abs((info.durationSeconds ?? 0) - 3) > 0.15 || !info.hasAudio || file.size < 10_000) {
    throw new Error(`Multi-track render failed validation: ${JSON.stringify(info)}, ${file.size} bytes`);
  }
  process.stdout.write(`Multi-track render passed: two overlapping video clips with a 0.3s crossfade + audio track, ${info.durationSeconds?.toFixed(2)}s, ${file.size} bytes.\n`);
} finally {
  await Promise.all(files.map((file) => rm(resolve(uploadDir, file), { force: true })));
}
