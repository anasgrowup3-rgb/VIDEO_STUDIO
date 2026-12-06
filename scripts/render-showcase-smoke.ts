import { mkdir, rm, stat } from "node:fs/promises";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { probeMedia } from "../src/media/probe.js";

function run(command: string, args: string[]): Promise<void> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => { stderr += chunk; });
    child.on("error", reject);
    child.on("close", (code) => code === 0 ? resolvePromise() : reject(new Error(command + " failed: " + stderr.slice(-2000))));
  });
}

const uploadDir = resolve("public/uploads");
const imagePath = resolve(uploadDir, "showcase-smoke.png");
const audioPath = resolve(uploadDir, "showcase-smoke.wav");
const outputLocation = "/tmp/video-studio-project-showcase-smoke.mp4";
await mkdir(uploadDir, { recursive: true });
try {
  await run("ffmpeg", ["-hide_banner", "-y", "-f", "lavfi", "-i", "color=c=orange:s=640x360", "-frames:v", "1", imagePath]);
  await run("ffmpeg", ["-hide_banner", "-y", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=15", "-c:a", "pcm_s16le", audioPath]);
  const serveUrl = await bundle({ entryPoint: resolve("src/index.ts") });
  const props = {
    projectName: "Showcase Smoke Test",
    tagline: "A real project promo composition.",
    description: "A compact showcase generated from project metadata.",
    features: ["Public project research", "Real Remotion composition", "Validated MP4 output"],
    sourceUrl: "https://github.com/example/showcase",
    screenshotPaths: ["uploads/showcase-smoke.png"],
    audioPath: "uploads/showcase-smoke.wav",
    accentColor: "#8bb8ff",
    durationSeconds: 15,
    outputWidth: 1080,
    outputHeight: 1920,
    fps: 30
  };
  const composition = await selectComposition({ serveUrl, id: "ProjectShowcase", inputProps: props });
  await renderMedia({
    composition, serveUrl, codec: "h264", outputLocation, inputProps: props,
    scale: 0.5, concurrency: 2,
    chromiumOptions: { gl: "swangle", features: { CanvasDrawElement: true } },
    timeoutInMilliseconds: 180_000
  });
  const file = await stat(outputLocation);
  const info = await probeMedia(outputLocation, "project-showcase-smoke");
  if (!file.isFile() || file.size < 10_000 || info.kind !== "video" || info.width !== 540 || info.height !== 960 || Math.abs((info.durationSeconds ?? 0) - 15) > 0.2 || !info.hasAudio) {
    throw new Error("Project Showcase output failed validation: " + JSON.stringify(info) + ", " + file.size + " bytes.");
  }
  process.stdout.write("Verified Project Showcase Remotion render with screenshot and audio: " + info.width + "x" + info.height + ", " + info.durationSeconds?.toFixed(2) + "s, " + file.size + " bytes.\n");
} finally {
  await Promise.all([rm(imagePath, { force: true }), rm(audioPath, { force: true })]);
}
